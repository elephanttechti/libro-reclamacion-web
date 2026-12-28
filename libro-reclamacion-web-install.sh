#!/bin/sh

set -e

echo "========================================"
echo " DEPLOY LIBRO RECLAMACION WEB"
echo "========================================"
echo ""

echo ">>> [1/5] Deteniendo y eliminando contenedor (si existe)"
sudo docker stop libro-reclamacion-web || true
sudo docker rm libro-reclamacion-web || true

echo ""
echo ">>> [2/5] Eliminando imagen existente (si existe)"
sudo docker rmi elephanttech/libro-reclamacion/libro-reclamacion-web || true

echo ""
echo ">>> [3/5] Cargando nueva imagen desde TAR"
sudo docker load < libro-reclamacion-web.tar

echo ""
echo ">>> [4/5] Levantando contenedor libro-reclamacion-web"
sudo docker run -d \
  --name libro-reclamacion-web \
  --restart unless-stopped \
  -p 8092:80 \
  elephanttech/libro-reclamacion/libro-reclamacion-web

echo ""
echo ">>> [5/5] Listando contenedores existentes"
sudo docker ps -a

echo ""
echo "========================================"
echo " DEPLOY FINALIZADO"
echo "========================================"
