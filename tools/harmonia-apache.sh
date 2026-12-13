export LD_LIBRARY_PATH=/tmp/apache/usr/lib/x86_64-linux-gnu
cat >httpd.conf <<CONF
ServerRoot "/tmp/apache/usr"
Listen 127.0.0.1:8126
PidFile "$PWD/http.pid"
ServerName localhost
ErrorLog "$PWD/apache.log"
TypesConfig /etc/mime.types
DocumentRoot "$PWD/dev"
Alias /trial/ "$PWD/dev/"
<Directory "$PWD/dev">
Require all granted
AllowOverride All
</Directory>
CONF
for mod in mpm_event authz_core authz_host dir mime headers alias rewrite;do echo "LoadModule ${mod}_module /tmp/apache/usr/lib/apache2/modules/mod_${mod}.so";done >mods
cat mods httpd.conf >local.conf
/tmp/apache/usr/sbin/apache2 -X -f "$PWD/local.conf" &
pid=$!
sleep 1
for p in / /en/ /trial/ /trial/en/ /widgets/radio.html /trial/widgets/radio.html /src/harmonia/live.mjs /trial/src/gaia/neural/greek.onnx /trial/src/gaia/neural/ort-wasm-simd-threaded.wasm /rank/private-store/ /src/ /manifest.webmanifest;do echo "$p";curl -sSI "http://127.0.0.1:8126$p" |grep -Ei 'HTTP/|Content-Type:|Content-Security';done
kill $pid
