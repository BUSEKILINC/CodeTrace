FROM python:3.12-slim-bookworm
RUN apt-get update && apt-get install -y --no-install-recommends gcc libc6-dev gdb && rm -rf /var/lib/apt/lists/*
COPY runner.py gdb_trace.py /opt/codetrace/
ENV CODETRACE_CONTAINER=1 PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
USER 65534:65534
WORKDIR /tmp
ENTRYPOINT ["python3", "/opt/codetrace/runner.py"]
