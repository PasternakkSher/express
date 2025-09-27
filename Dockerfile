FROM ubuntu:latest
LABEL authors="kukli"

ENTRYPOINT ["top", "-b"]