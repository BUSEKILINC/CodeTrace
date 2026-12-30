from server import check_image,execute_isolated
ok,msg=check_image();assert ok,msg
source='#include <stdio.h>\nint fact(int n){\nif(n<=1)return 1;\nreturn n*fact(n-1);\n}\nint main(void){\nint answer=fact(4);\nprintf("%d\\n",answer);\nreturn 0;\n}'
r=execute_isolated({"source":source,"mode":"run"});assert r.get("compiled") and r.get("stdout","").strip()=="24" and r.get("exitCode")==0,r
r=execute_isolated({"source":"int main( {","mode":"run"});assert not r.get("compiled") and r.get("diagnostics"),r
r=execute_isolated({"source":source,"mode":"debug"});assert r.get("frames") and any(len(f.get("stack",[]))>1 for f in r["frames"]),r
assert r.get("stdout","").strip()=="24",r
print("GCC compile/run, syntax diagnostic and actual GDB recursion checks passed.")
