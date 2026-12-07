#!/bin/bash
VERSION=$1

docker build -t artiwnl/revolution-manager:${VERSION} .
docker push artiwnl/revolution-manager:${VERSION}
