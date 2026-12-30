"""Executed by actual GNU GDB in the container."""
import gdb, json, os
frames=[]; exit_code=None; failure=None; signal_name=None
def exited(event):
    global exit_code
    exit_code=getattr(event,"exit_code",None)
def stopped(event):
    global signal_name
    if isinstance(event,gdb.SignalEvent): signal_name=event.stop_signal
gdb.events.exited.connect(exited)
gdb.events.stop.connect(stopped)
def capture():
    frame=gdb.newest_frame(); stack=[]; top_line=None
    while frame is not None and len(stack)<32:
        try:
            sal=frame.find_sal()
            if sal.symtab and os.path.basename(sal.symtab.filename)=="main.c":
                if top_line is None: top_line=sal.line
                variables=[]; seen=set()
                try:
                    block=frame.block()
                    while block and not block.is_global and not block.is_static and len(variables)<22:
                        for symbol in block:
                            if len(variables)>=22: break
                            if symbol.name in seen or not (symbol.is_argument or symbol.is_variable): continue
                            seen.add(symbol.name)
                            try: value=str(symbol.value(frame))[:220]
                            except (gdb.error,RuntimeError): value="<unavailable>"
                            variables.append({"name":str(symbol.name)[:80],"value":value})
                        block=block.superblock
                except (gdb.error,RuntimeError): pass
                stack.append({"name":str(frame.name() or "?")[:100],"line":sal.line,"variables":variables})
        except (gdb.error,RuntimeError): pass
        frame=frame.older()
    return {"line":top_line,"stack":stack} if top_line is not None else None
try:
    for c in ("set pagination off","set confirm off","set disable-randomization off","set print elements 12","set print repeats 5","set step-mode off"): gdb.execute(c)
    gdb.execute("start < /tmp/input.txt > /tmp/program.out 2> /tmp/program.err",to_string=True)
    for _ in range(100):
        if signal_name or not gdb.selected_inferior().threads(): break
        state=capture()
        if state:
            if len(json.dumps(frames+[state],ensure_ascii=False).encode("utf8"))>100000:
                failure="GDB iz boyutu sınırı."; break
            frames.append(state)
        gdb.execute("step" if state else "finish",to_string=True)
    if gdb.selected_inferior().threads() and not signal_name and not failure: failure="GDB adım sınırı (100); program tamamlanmadan durduruldu."
    if signal_name: failure="GDB sinyali: "+signal_name
except Exception as e: failure="GDB: "+str(e)[:500]
finally:
    with open("/tmp/trace.json","w",encoding="utf8") as f: json.dump({"frames":frames,"exitCode":exit_code,"debugError":failure,"signal":signal_name},f,ensure_ascii=False)
