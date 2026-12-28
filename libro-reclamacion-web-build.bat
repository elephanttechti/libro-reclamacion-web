@echo off
echo ===============================
echo BUILD DOCKER IMAGE
echo ===============================
docker build -t elephanttech/libro-reclamacion/libro-reclamacion-web .
IF ERRORLEVEL 1 EXIT /B 1

echo ===============================
echo SAVE IMAGE TO TAR
echo ===============================
docker save elephanttech/libro-reclamacion/libro-reclamacion-web > libro-reclamacion-web.tar
IF ERRORLEVEL 1 EXIT /B 1

echo ===============================
echo COPY IMAGE AND INSTALL SCRIPT TO SERVER
echo ===============================
gcloud compute scp libro-reclamacion-web.tar libro-reclamacion-web-install.sh tecnova@server-docker:/home/tecnova
IF ERRORLEVEL 1 EXIT /B 1
