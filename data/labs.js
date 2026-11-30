window.EXAM_DATA = window.EXAM_DATA || {};

window.EXAM_DATA.labs = [
  // ==================== LFCS HANDS-ON DRILLS (9) ====================
  {
    id: "lab-lfcs-1",
    cert: "LFCS",
    domain: "Storage",
    weight: "High Weight (Storage 20%)",
    timeTarget: "10 min",
    title: "Provision & Online-Extend an LVM XFS Volume Persistently",
    scenario: "A new 4 GiB disk `/dev/sdb` is attached. Create a Volume Group named `vg_prod`, a 2 GiB Logical Volume `lv_db` formatted with XFS, and mount it persistently by UUID at `/srv/db`. Then extend `lv_db` by an additional 1 GiB online without unmounting.",
    hint: "Use `pvcreate` -> `vgcreate` -> `lvcreate` -> `mkfs.xfs` -> `blkid` into `/etc/fstab` -> `findmnt --verify && mount -a` -> `lvextend -r -L +1G`.",
    solution: String.raw`pvcreate /dev/sdb
vgcreate vg_prod /dev/sdb
lvcreate -L 2G -n lv_db vg_prod
mkfs.xfs /dev/vg_prod/lv_db
mkdir -p /srv/db
UUID=$(blkid -s UUID -o value /dev/vg_prod/lv_db)
echo "UUID=$UUID /srv/db xfs defaults 0 0" >> /etc/fstab
findmnt --verify && mount -a
lvextend -r -L +1G /dev/vg_prod/lv_db`,
    verify: String.raw`lvs vg_prod/lv_db
df -hT /srv/db          # should show ~3.0G xfs
findmnt --verify        # 0 errors`
  },
  {
    id: "lab-lfcs-2",
    cert: "LFCS",
    domain: "Users and Groups",
    weight: "Medium Weight (Users & Groups 10%)",
    timeTarget: "8 min",
    title: "Collaborative Team Directory with SGID, POSIX ACLs & Scoped Sudo",
    scenario: "Create group `ops`, users `alice` (member of `ops`) and `auditor` (NOT in `ops`). Create `/srv/ops` owned by `root:ops` with permissions `2770` so new files inherit group `ops`. Grant `auditor` read+execute access to `/srv/ops` and all future files via POSIX ACLs, and allow `alice` to run only `/usr/bin/systemctl restart nginx` via passwordless sudo.",
    hint: "Use `chmod 2770`, `setfacl -m` AND `setfacl -d -m` (default ACL for future files), and `visudo -c` after writing `/etc/sudoers.d/alice`.",
    solution: String.raw`groupadd ops
useradd -m -s /bin/bash -G ops alice
useradd -m -s /bin/bash auditor
mkdir -p /srv/ops
chown root:ops /srv/ops
chmod 2770 /srv/ops
setfacl -m u:auditor:rx /srv/ops
setfacl -d -m u:auditor:rx /srv/ops
echo "alice ALL=(root) NOPASSWD: /usr/bin/systemctl restart nginx" > /etc/sudoers.d/alice
chmod 440 /etc/sudoers.d/alice
visudo -c`,
    verify: String.raw`ls -ld /srv/ops         # drwxrws---+ root ops
getfacl /srv/ops
sudo -l -U alice`
  },
  {
    id: "lab-lfcs-3",
    cert: "LFCS",
    domain: "Operations Deployment",
    weight: "High Weight (Ops Deployment 25%)",
    timeTarget: "10 min",
    title: "Custom Auto-Recovering systemd Service + Persistent Kernel Tuning",
    scenario: "Create a systemd service `/etc/systemd/system/healthbeat.service` running `/bin/sh -c 'while true; do date >> /var/log/healthbeat.log; sleep 10; done'` that auto-restarts 3 seconds after failure, enforces `MemoryMax=128M` and `CPUQuota=25%`, and starts automatically at boot. Also persistently enable IPv4 forwarding (`net.ipv4.ip_forward = 1`) and `vm.swappiness = 10`.",
    hint: "Remember `systemctl daemon-reload` and `systemctl enable --now`. Persist sysctl params in `/etc/sysctl.d/99-exam.conf` and load with `sysctl --system`.",
    solution: String.raw`cat <<'EOF' > /etc/systemd/system/healthbeat.service
[Unit]
Description=Healthbeat Logger
After=network.target

[Service]
Type=simple
ExecStart=/bin/sh -c 'while true; do date >> /var/log/healthbeat.log; sleep 10; done'
Restart=on-failure
RestartSec=3s
MemoryMax=128M
CPUQuota=25%

[Install]
WantedBy=multi-user.target
EOF
systemctl daemon-reload
systemctl enable --now healthbeat.service

cat <<'EOF' > /etc/sysctl.d/99-exam.conf
net.ipv4.ip_forward = 1
vm.swappiness = 10
EOF
sysctl --system`,
    verify: String.raw`systemctl is-enabled healthbeat.service
systemctl is-active healthbeat.service
systemctl show healthbeat.service -p MemoryMax -p CPUQuotaPerSecUSec
kill -9 $(systemctl show -p MainPID --value healthbeat.service)
sleep 4 && systemctl is-active healthbeat.service
sysctl net.ipv4.ip_forward vm.swappiness`
  },
  {
    id: "lab-lfcs-4",
    cert: "LFCS",
    domain: "Networking",
    weight: "High Weight (Networking 25%)",
    timeTarget: "10 min",
    title: "Exam-Safe Firewall Redirect (8888 -> 80), OpenSSH Hardening & Chrony",
    scenario: "Harden SSH so root login and password auth are disabled without breaking key-based auth. Configure the active firewall (firewalld or ufw) to allow TCP 22, 443, AND the mandatory LFCS management ports (8080, 4505, 4506), and persistently redirect incoming TCP port `8888` to local port `80` (NEVER block or redirect 8080!). Verify Chrony NTP synchronization.",
    hint: "Validate SSH config with `sshd -t` BEFORE reloading! Always explicitly allow 8080/tcp, 4505/tcp, 4506/tcp so you never break the exam harness.",
    solution: String.raw`# 1. SSH hardening drop-in
cat <<'EOF' > /etc/ssh/sshd_config.d/99-hardening.conf
PermitRootLogin no
PasswordAuthentication no
PubkeyAuthentication yes
EOF
sshd -t && systemctl reload sshd

# 2. Firewalld example (preserve 8080, 4505, 4506; redirect safe port 8888 -> 80!)
firewall-cmd --permanent --add-service=ssh --add-service=https
firewall-cmd --permanent --add-port=8080/tcp --add-port=4505/tcp --add-port=4506/tcp
firewall-cmd --permanent --add-port=8888/tcp
firewall-cmd --permanent --add-forward-port=port=8888:proto=tcp:toport=80
firewall-cmd --reload

# (If Ubuntu UFW, ALWAYS allow 22, 8080, 4505, 4506 BEFORE 'ufw enable'!)

# 3. Verify NTP
chronyc sources -v
timedatectl status`,
    verify: String.raw`sshd -T | grep -E 'permitrootlogin|passwordauthentication'
firewall-cmd --list-all     # confirm 8080, 4505, 4506 open + 8888->80 forward
chronyc tracking`
  },
  {
    id: "lab-lfcs-5",
    cert: "LFCS",
    domain: "Essential Commands",
    weight: "Medium Weight (Essential Commands 20%)",
    timeTarget: "8 min",
    title: "Find, Archive, Text Pipeline & Self-Signed OpenSSL Certificate",
    scenario: "Find all regular files under `/etc` modified in the last 7 days larger than 1 KiB, save their paths sorted alphabetically to `/tmp/recent-etc.txt`, create a gzipped tar archive `/tmp/etc-conf.tar.gz` of `/etc/ssh` preserving permissions, and generate a 365-day self-signed TLS cert `/etc/ssl/private/app.key` + `/etc/ssl/certs/app.crt` with CN `portal.internal`.",
    hint: "`find /etc -type f -mtime -7 -size +1k`, `tar -czpf`, and `openssl req -x509 -newkey rsa:2048 -nodes`.",
    solution: String.raw`find /etc -xdev -type f -mtime -7 -size +1k 2>/dev/null | sort > /tmp/recent-etc.txt
tar -czpf /tmp/etc-conf.tar.gz /etc/ssh
openssl req -x509 -newkey rsa:2048 -nodes -days 365 \
  -keyout /etc/ssl/private/app.key \
  -out /etc/ssl/certs/app.crt \
  -subj "/CN=portal.internal"
chmod 600 /etc/ssl/private/app.key`,
    verify: String.raw`head /tmp/recent-etc.txt
tar -tzf /tmp/etc-conf.tar.gz | head
openssl x509 -in /etc/ssl/certs/app.crt -noout -subject -dates`
  },
  {
    id: "lab-lfcs-6",
    cert: "LFCS",
    domain: "Storage",
    weight: "Medium Weight (Storage 20%)",
    timeTarget: "8 min",
    title: "Diagnose Full /var with Deleted-Open File & Add Persistent 512MB Swap",
    scenario: "An application reports `No space left on device` on `/var`, yet `du -xhd1 /var` doesn't add up to `df -h /var`. Locate the deleted file still held open by a process, reclaim the space, and add a persistent 512 MiB swapfile at `/swapfile`.",
    hint: "Run `lsof +L1` to find unlinked open files; restart that service. Then create `/swapfile` with `chmod 600`, `mkswap`, `swapon`, and `/etc/fstab`.",
    solution: String.raw`# 1. Identify deleted open files & restart owning daemon
lsof +L1
# Example: systemctl restart <owning-service>

# 2. Add persistent 512 MiB swapfile
dd if=/dev/zero of=/swapfile bs=1M count=512
chmod 600 /swapfile
mkswap /swapfile
swapon /swapfile
echo "/swapfile none swap sw 0 0" >> /etc/fstab`,
    verify: String.raw`df -h /var && lsof +L1
swapon --show && free -h
grep swapfile /etc/fstab`
  },
  {
    id: "lab-lfcs-7",
    cert: "LFCS",
    domain: "Operations Deployment",
    weight: "High Weight (Ops Deployment 25%)",
    timeTarget: "10 min",
    title: "systemd Timer, `at` Job, User Limits & Persistent Container",
    scenario: "Create a persistent systemd timer `cleanup.timer` that triggers `cleanup.service` daily at 02:15 (`Persistent=true`). Schedule a one-shot `at` job 5 minutes from now writing `done` to `/tmp/at-check.txt`. Set user `alice`'s soft/hard `nofile` limits to `4096`/`8192` in `/etc/security/limits.d/99-alice.conf`. Finally, run a detached container named `static-web` serving `/srv/www` read-only on host port `8889:80` with restart policy `always`.",
    hint: "Pair `cleanup.service` (Type=oneshot) with `cleanup.timer` (`OnCalendar=*-*-* 02:15:00`), enable `atd`, and use `podman run -d --restart=always -p 8889:80 -v /srv/www:/usr/share/nginx/html:ro,Z`.",
    solution: String.raw`# 1. systemd oneshot service + persistent timer
cat <<'EOF' > /etc/systemd/system/cleanup.service
[Unit]
Description=Daily Temp Cleanup
[Service]
Type=oneshot
ExecStart=/usr/bin/find /tmp -type f -mtime +7 -delete
EOF

cat <<'EOF' > /etc/systemd/system/cleanup.timer
[Unit]
Description=Run cleanup daily at 02:15
[Timer]
OnCalendar=*-*-* 02:15:00
Persistent=true
[Install]
WantedBy=timers.target
EOF
systemctl daemon-reload && systemctl enable --now cleanup.timer

# 2. One-shot 'at' job
systemctl enable --now atd
echo "echo done > /tmp/at-check.txt" | at now + 5 minutes

# 3. Persistent user limits
cat <<'EOF' > /etc/security/limits.d/99-alice.conf
alice soft nofile 4096
alice hard nofile 8192
EOF

# 4. Detached container with port, RO volume, and restart policy
mkdir -p /srv/www && echo "hello" > /srv/www/index.html
podman run -d --name static-web -p 8889:80 \
  -v /srv/www:/usr/share/nginx/html:ro,Z \
  --restart=always nginx:1.27`,
    verify: String.raw`systemctl list-timers cleanup.timer
atq
cat /etc/security/limits.d/99-alice.conf
podman ps --filter name=static-web && curl -s http://127.0.0.1:8889/`
  },
  {
    id: "lab-lfcs-8",
    cert: "LFCS",
    domain: "Networking",
    weight: "High Weight (Networking 25%)",
    timeTarget: "10 min",
    title: "nftables NAT Masquerade + nginx Load-Balanced Reverse Proxy",
    scenario: "Enable IPv4 forwarding persistently and configure `nftables` to masquerade outbound traffic on `eth0` and redirect incoming TCP port `8888` to local port `80` (persisted in `/etc/nftables.conf`, leaving 8080/4505/4506 untouched!). Then configure `nginx` on port `80` as a round-robin load balancer forwarding to `127.0.0.1:9001` and `127.0.0.1:9002`.",
    hint: "Enable `net.ipv4.ip_forward = 1`, add `ip nat` prerouting/postrouting chains with `nft`, save to `/etc/nftables.conf`, and validate nginx with `nginx -t` before reloading.",
    solution: String.raw`# 1. Persistent IP forwarding
echo "net.ipv4.ip_forward = 1" > /etc/sysctl.d/99-nat.conf
sysctl --system

# 2. nftables NAT & redirect 8888 -> 80
nft add table ip nat
nft 'add chain ip nat prerouting { type nat hook prerouting priority dstnat; }'
nft 'add chain ip nat postrouting { type nat hook postrouting priority srcnat; }'
nft add rule ip nat prerouting tcp dport 8888 redirect to :80
nft add rule ip nat postrouting oifname "eth0" masquerade
nft list ruleset > /etc/nftables.conf
systemctl enable nftables

# 3. nginx load-balanced reverse proxy
cat <<'EOF' > /etc/nginx/conf.d/lb.conf
upstream app_backends {
  server 127.0.0.1:9001;
  server 127.0.0.1:9002;
}
server {
  listen 80 default_server;
  location / {
    proxy_pass http://app_backends;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
  }
}
EOF
nginx -t && systemctl enable --now nginx && systemctl reload nginx`,
    verify: String.raw`sysctl net.ipv4.ip_forward
nft list table ip nat
nginx -t && ss -tlnp | grep :80`
  },
  {
    id: "lab-lfcs-9",
    cert: "LFCS",
    domain: "Essential Commands",
    weight: "Medium Weight (Essential Commands + Storage)",
    timeTarget: "10 min",
    title: "Git Branch/Merge + OpenSSL CA-Signed CSR + NFS Server Export",
    scenario: "Part A: Initialize `/srv/config-repo`, commit `app.conf` on `main`, create branch `tls`, modify `app.conf`, commit, and merge `tls` back into `main`. Part B: Generate key `svc.key` + CSR `svc.csr` (`CN=svc.local`) and sign it using an existing local CA (`/root/ca.crt`, `/root/ca.key`) to produce `svc.crt`. Part C: Export `/srv/nfs/share` read-write to `192.168.1.0/24` in `/etc/exports`.",
    hint: "Use `openssl x509 -req -in svc.csr -CA /root/ca.crt -CAkey /root/ca.key -CAcreateserial -out svc.crt -days 365`, and `exportfs -rav` after editing `/etc/exports`.",
    solution: String.raw`# Part A: Git workflow
mkdir -p /srv/config-repo && cd /srv/config-repo
git init -b main
git config user.name "SysAdmin" && git config user.email "admin@local"
echo "tls=false" > app.conf && git add app.conf && git commit -m "initial"
git checkout -b tls
echo "tls=true" > app.conf && git commit -am "enable tls"
git checkout main && git merge tls

# Part B: CSR + Local CA signing
openssl genrsa -out /tmp/svc.key 2048
chmod 600 /tmp/svc.key
openssl req -new -key /tmp/svc.key -out /tmp/svc.csr -subj "/CN=svc.local"
openssl x509 -req -in /tmp/svc.csr -CA /root/ca.crt -CAkey /root/ca.key \
  -CAcreateserial -out /tmp/svc.crt -days 365

# Part C: NFS server export
mkdir -p /srv/nfs/share
echo "/srv/nfs/share 192.168.1.0/24(rw,sync,no_subtree_check)" >> /etc/exports
exportfs -rav`,
    verify: String.raw`git -C /srv/config-repo log --oneline -n 3 && cat /srv/config-repo/app.conf
openssl verify -CAfile /root/ca.crt /tmp/svc.crt
showmount -e localhost`
  },

  // ==================== CKA HANDS-ON DRILLS (8) ====================
  {
    id: "lab-cka-1",
    cert: "CKA",
    domain: "Cluster Architecture",
    weight: "Practical DR (Legacy CKA — Still Worth Mastering)",
    timeTarget: "10 min",
    title: "etcd Snapshot Backup & Full Cluster Disaster Restore",
    scenario: "Save a snapshot of the running etcd cluster to `/opt/backup/etcd-snap.db`. Then simulate disaster recovery by restoring `/opt/backup/etcd-snap.db` into `/var/lib/etcd-restored` and updating the etcd static pod manifest so the cluster runs from the restored data directory.",
    hint: "Read cert paths directly from `/etc/kubernetes/manifests/etcd.yaml`. After restoring, change the `etcd-data` hostPath `path:` to `/var/lib/etcd-restored`.",
    solution: String.raw`mkdir -p /opt/backup
ETCDCTL_API=3 etcdctl snapshot save /opt/backup/etcd-snap.db \
  --endpoints=https://127.0.0.1:2379 \
  --cacert=/etc/kubernetes/pki/etcd/ca.crt \
  --cert=/etc/kubernetes/pki/etcd/server.crt \
  --key=/etc/kubernetes/pki/etcd/server.key

# Verify snapshot integrity
ETCDCTL_API=3 etcdutl snapshot status /opt/backup/etcd-snap.db -w table

# Restore to fresh directory
ETCDCTL_API=3 etcdutl snapshot restore /opt/backup/etcd-snap.db \
  --data-dir=/var/lib/etcd-restored

# Backup & update /etc/kubernetes/manifests/etcd.yaml:
cp /etc/kubernetes/manifests/etcd.yaml /root/etcd.yaml.bak
# Edit volumes -> name: etcd-data -> hostPath -> path: /var/lib/etcd-restored`,
    verify: String.raw`crictl ps | grep etcd
kubectl get nodes
kubectl get pods -A`
  },
  {
    id: "lab-cka-2",
    cert: "CKA",
    domain: "Services & Networking",
    weight: "High Weight (Services & Networking 20%)",
    timeTarget: "10 min",
    title: "Gateway API: HTTPS TLS Listener + HTTPRoute URLRewrite & Canary Split",
    scenario: "In namespace `shop`, an existing `GatewayClass` named `nginx` and TLS Secret `shop-tls` exist. Create a `Gateway` named `shop-gw` listening on HTTP port 80 AND HTTPS port 443 (`Terminate` with `shop-tls`) for `shop.example.com`. Create an `HTTPRoute` named `shop-route` that matches `/v1`, rewrites the prefix to `/api`, and splits traffic 80% to `api-v1:80` and 20% to `api-v2:80`.",
    hint: "Use `apiVersion: gateway.networking.k8s.io/v1`. Add a `URLRewrite` filter with `ReplacePrefixMatch` and set `weight: 80` / `weight: 20` under `backendRefs`.",
    solution: String.raw`cat <<'EOF' | kubectl apply -f -
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: shop-gw
  namespace: shop
spec:
  gatewayClassName: nginx
  listeners:
  - name: http
    protocol: HTTP
    port: 80
    hostname: "shop.example.com"
  - name: https
    protocol: HTTPS
    port: 443
    hostname: "shop.example.com"
    tls:
      mode: Terminate
      certificateRefs:
      - name: shop-tls
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: shop-route
  namespace: shop
spec:
  parentRefs:
  - name: shop-gw
  hostnames:
  - "shop.example.com"
  rules:
  - matches:
    - path:
        type: PathPrefix
        value: /v1
    filters:
    - type: URLRewrite
      urlRewrite:
        path:
          type: ReplacePrefixMatch
          replacePrefixMatch: /api
    backendRefs:
    - name: api-v1
      port: 80
      weight: 80
    - name: api-v2
      port: 80
      weight: 20
EOF`,
    verify: String.raw`kubectl get gateway,httproute -n shop
kubectl describe httproute shop-route -n shop | grep -A 5 Conditions   # Accepted: True, ResolvedRefs: True`
  },
  {
    id: "lab-cka-3",
    cert: "CKA",
    domain: "Cluster Architecture",
    weight: "High Weight (Cluster Architecture 25%)",
    timeTarget: "8 min",
    title: "Deploy with Helm Values Override & Patch with Kustomize Overlay",
    scenario: "Part A: Add the upstream `metrics-server` Helm repo, inspect default values, and install release `ms` in namespace `monitoring` (create if missing) overriding `replicas=2` and `args={--kubelet-insecure-tls}`. Part B: Given a Kustomize `base/` directory containing Deployment `api`, create `overlays/prod/kustomization.yaml` setting `namespace: prod`, image tag `nginx:1.27`, and `replicas: 4`, preview it, then apply.",
    hint: "`helm upgrade --install ... --create-namespace --set ...`, `kubectl kustomize overlays/prod`, and `kubectl apply -k overlays/prod`. (Avoid `bitnami/nginx` in home labs due to Bitnami's 2025 free catalog cutback.)",
    solution: String.raw`# Part A: Helm (using resilient upstream chart)
helm repo add metrics-server https://kubernetes-sigs.github.io/metrics-server/
helm repo update
helm show values metrics-server/metrics-server | head -n 30
helm upgrade --install ms metrics-server/metrics-server \
  -n monitoring --create-namespace \
  --set replicas=2 \
  --set 'args={--kubelet-insecure-tls}'

# Part B: Kustomize Overlay
mkdir -p overlays/prod
cat <<'EOF' > overlays/prod/kustomization.yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: prod
resources:
  - ../../base
images:
  - name: nginx
    newTag: "1.27"
replicas:
  - name: api
    count: 4
EOF
kubectl create ns prod --dry-run=client -o yaml | kubectl apply -f -
kubectl kustomize overlays/prod
kubectl apply -k overlays/prod`,
    verify: String.raw`helm list -n monitoring
kubectl get deploy -n monitoring
kubectl get deploy api -n prod -o wide`
  },
  {
    id: "lab-cka-4",
    cert: "CKA",
    domain: "Workloads & Scheduling",
    weight: "Medium Weight (Workloads 15%)",
    timeTarget: "10 min",
    title: "Patch Deployment CPU Requests + HPA v2 + Multi-Container Log Sidecar",
    scenario: "In namespace `prod`, Part A: Ensure Deployment `checkout` has `requests.cpu: 100m`, then create an `autoscaling/v2` HorizontalPodAutoscaler named `checkout-hpa` targeting 50% average CPU utilization (`minReplicas: 2`, `maxReplicas: 6`, scaleDown `stabilizationWindowSeconds: 120`). Part B: Create Pod `logger` with main container `app` writing timestamps to `/var/log/app/app.log` and a sidecar container `shipper` sharing an `emptyDir` volume at `/var/log/app` that tails `/var/log/app/app.log`.",
    hint: "Set `requests.cpu` cleanly with `kubectl set resources deploy/checkout -n prod --requests=cpu=100m` before creating the HPA so TARGETS never stalls at `<unknown>`!",
    solution: String.raw`# Part A: Set requests.cpu on Deployment 'checkout' & create HPA v2
kubectl set resources deploy/checkout -n prod --requests=cpu=100m

cat <<'EOF' | kubectl apply -f -
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: checkout-hpa
  namespace: prod
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: checkout
  minReplicas: 2
  maxReplicas: 6
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 50
  behavior:
    scaleDown:
      stabilizationWindowSeconds: 120
EOF

# Part B: Multi-container Pod 'logger' sharing an emptyDir log volume
cat <<'EOF' | kubectl apply -f -
apiVersion: v1
kind: Pod
metadata:
  name: logger
  namespace: prod
spec:
  volumes:
  - name: shared-logs
    emptyDir: {}
  containers:
  - name: app
    image: busybox:1.36
    command: ["sh", "-c", "while true; do date >> /var/log/app/app.log; sleep 5; done"]
    volumeMounts:
    - name: shared-logs
      mountPath: /var/log/app
  - name: shipper
    image: busybox:1.36
    command: ["sh", "-c", "tail -n+1 -F /var/log/app/app.log"]
    volumeMounts:
    - name: shared-logs
      mountPath: /var/log/app
      readOnly: true
EOF`,
    verify: String.raw`kubectl get deploy checkout -n prod -o jsonpath='{.spec.template.spec.containers[0].resources}'; echo
kubectl get hpa checkout-hpa -n prod    # verify TARGETS shows e.g. 5%/50%, NOT <unknown>
kubectl logs logger -n prod -c shipper --tail=5`
  },
  {
    id: "lab-cka-5",
    cert: "CKA",
    domain: "Services & Networking",
    weight: "High Weight (Networking 20%)",
    timeTarget: "10 min",
    title: "Zero-Trust NetworkPolicy with Namespace+Pod AND Selector + DNS Egress",
    scenario: "In namespace `backend`, create a NetworkPolicy `db-strict` targeting Pods labeled `tier=db`. Allow ingress ONLY on TCP port `5432` from Pods labeled `app=api` located in namespaces labeled `env=prod`. Allow egress ONLY to CoreDNS (`kube-system`, `k8s-app=kube-dns`) on UDP/TCP port 53.",
    hint: "Put `namespaceSelector` and `podSelector` in the SAME list element (only ONE `-`) so they combine with AND, not OR!",
    solution: String.raw`cat <<'EOF' | kubectl apply -f -
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: db-strict
  namespace: backend
spec:
  podSelector:
    matchLabels:
      tier: db
  policyTypes:
  - Ingress
  - Egress
  ingress:
  - from:
    - namespaceSelector:
        matchLabels:
          env: prod
      podSelector:
        matchLabels:
          app: api
    ports:
    - protocol: TCP
      port: 5432
  egress:
  - to:
    - namespaceSelector:
        matchLabels:
          kubernetes.io/metadata.name: kube-system
      podSelector:
        matchLabels:
          k8s-app: kube-dns
    ports:
    - protocol: UDP
      port: 53
    - protocol: TCP
      port: 53
EOF`,
    verify: String.raw`kubectl describe netpol db-strict -n backend
# Test allowed pod -> db:5432 succeeds; unauthorized pod -> times out`
  },
  {
    id: "lab-cka-6",
    cert: "CKA",
    domain: "Troubleshooting",
    weight: "Very High Weight (Troubleshooting 30%)",
    timeTarget: "12 min",
    title: "Node NotReady Recovery & kubeadm v1.37 Worker Upgrade",
    scenario: "Worker node `node01` is `NotReady`. Diagnose why `kubelet` is failing, recover it to `Ready`, then safely drain `node01`, upgrade `kubeadm`, `kubelet`, and `kubectl` to Kubernetes `v1.37.2` (updating the apt repo from `v1.36` to `v1.37` if needed), and uncordon it.",
    hint: "SSH to `node01`: `systemctl status kubelet containerd`, `journalctl -u kubelet -n 40`. After recovery: drain → update repo → unhold/install kubeadm → `kubeadm upgrade node` → unhold/install kubelet & kubectl → daemon-reload + restart kubelet → uncordon.",
    solution: String.raw`# On node01 (recovery):
systemctl status containerd kubelet --no-pager
journalctl -u kubelet -n 40 --no-pager
systemctl enable --now containerd kubelet

# On controlplane (drain):
kubectl drain node01 --ignore-daemonsets --delete-emptydir-data

# On node01 (upgrade to v1.37.2):
sed -i 's/v1\.36/v1.37/g' /etc/apt/sources.list.d/kubernetes.list
apt-get update
apt-mark unhold kubeadm && apt-get install -y kubeadm='1.37.2-*' && apt-mark hold kubeadm
kubeadm upgrade node
apt-mark unhold kubelet kubectl && apt-get install -y kubelet='1.37.2-*' kubectl='1.37.2-*' && apt-mark hold kubelet kubectl
systemctl daemon-reload && systemctl restart kubelet

# On controlplane (uncordon):
kubectl uncordon node01`,
    verify: String.raw`kubectl get nodes -o wide   # node01 shows Ready & v1.37.2, no SchedulingDisabled`
  },
  {
    id: "lab-cka-7",
    cert: "CKA",
    domain: "Cluster Architecture",
    weight: "High Weight (Cluster Architecture 25%)",
    timeTarget: "12 min",
    title: "Bootstrap a v1.37 Control Plane Node From Scratch (Node Prep + kubeadm init)",
    scenario: "A fresh Ubuntu node needs to become a Kubernetes v1.37 control-plane node. Disable swap, load `overlay` and `br_netfilter`, configure bridging & IP forwarding sysctls, configure `containerd` with `SystemdCgroup = true`, install `kubeadm`/`kubelet`/`kubectl` from `pkgs.k8s.io` v1.37, and run `kubeadm init --pod-network-cidr=192.168.0.0/16`.",
    hint: "Do NOT skip `SystemdCgroup = true` in `/etc/containerd/config.toml` + `systemctl restart containerd`, and remember to copy `/etc/kubernetes/admin.conf` to `~/.kube/config` afterward.",
    solution: String.raw`swapoff -a && sed -i '/ swap / s/^/#/' /etc/fstab
printf "overlay\nbr_netfilter\n" > /etc/modules-load.d/k8s.conf
modprobe overlay && modprobe br_netfilter

cat <<'EOF' > /etc/sysctl.d/k8s.conf
net.bridge.bridge-nf-call-iptables  = 1
net.bridge.bridge-nf-call-ip6tables = 1
net.ipv4.ip_forward                 = 1
EOF
sysctl --system

containerd config default > /etc/containerd/config.toml
sed -i 's/SystemdCgroup = false/SystemdCgroup = true/' /etc/containerd/config.toml
systemctl enable --now containerd && systemctl restart containerd

curl -fsSL https://pkgs.k8s.io/core:/stable:/v1.37/deb/Release.key \
  | gpg --dearmor -o /etc/apt/keyrings/kubernetes-apt-keyring.gpg
echo 'deb [signed-by=/etc/apt/keyrings/kubernetes-apt-keyring.gpg] https://pkgs.k8s.io/core:/stable:/v1.37/deb/ /' \
  > /etc/apt/sources.list.d/kubernetes.list
apt-get update && apt-get install -y kubelet kubeadm kubectl
apt-mark hold kubelet kubeadm kubectl

kubeadm init --pod-network-cidr=192.168.0.0/16
mkdir -p $HOME/.kube && cp /etc/kubernetes/admin.conf $HOME/.kube/config`,
    verify: String.raw`kubectl get nodes
kubectl get pods -n kube-system   # control-plane pods Running; Ready once CNI installed`
  },
  {
    id: "lab-cka-8",
    cert: "CKA",
    domain: "Cluster Architecture",
    weight: "High Weight (Cluster Architecture + Workloads)",
    timeTarget: "10 min",
    title: "Onboard User via CSR + Kubeconfig + LimitRange/ResourceQuota/PriorityClass",
    scenario: "Create an X.509 client certificate for user `dev1` (group `devs`) using a Kubernetes `CertificateSigningRequest`, approve it, and bind a Role in namespace `team-a` allowing `get,list,create` on `pods`. Also create a `PriorityClass` named `critical-app` (`value: 500000`) and a `LimitRange` in `team-a` setting default container requests `100m`/`128Mi` and limits `250m`/`256Mi`.",
    hint: "Use `base64 -w 0` when embedding the CSR, `signerName: kubernetes.io/kube-apiserver-client`, `usages: [\"client auth\"]`, and approve with `kubectl certificate approve dev1`.",
    solution: String.raw`kubectl create ns team-a --dry-run=client -o yaml | kubectl apply -f -
openssl genrsa -out dev1.key 2048
openssl req -new -key dev1.key -out dev1.csr -subj "/CN=dev1/O=devs"
CSR_B64=$(base64 -w 0 < dev1.csr)

cat <<EOF | kubectl apply -f -
apiVersion: certificates.k8s.io/v1
kind: CertificateSigningRequest
metadata:
  name: dev1
spec:
  request: $CSR_B64
  signerName: kubernetes.io/kube-apiserver-client
  expirationSeconds: 86400
  usages: ["client auth"]
EOF

kubectl certificate approve dev1
kubectl get csr dev1 -o jsonpath='{.status.certificate}' | base64 -d > dev1.crt
kubectl create role pod-mgr -n team-a --verb=get,list,create --resource=pods
kubectl create rolebinding dev1-pods -n team-a --role=pod-mgr --user=dev1

cat <<'EOF' | kubectl apply -f -
apiVersion: scheduling.k8s.io/v1
kind: PriorityClass
metadata:
  name: critical-app
value: 500000
globalDefault: false
---
apiVersion: v1
kind: LimitRange
metadata:
  name: team-a-defaults
  namespace: team-a
spec:
  limits:
  - type: Container
    default: { cpu: "250m", memory: "256Mi" }
    defaultRequest: { cpu: "100m", memory: "128Mi" }
EOF`,
    verify: String.raw`kubectl auth can-i create pods -n team-a --as=dev1      # yes
kubectl auth can-i delete pods -n team-a --as=dev1      # no
kubectl get priorityclass critical-app && kubectl describe limitrange team-a-defaults -n team-a`
  },

  // ==================== CKS HANDS-ON DRILLS (7) ====================
  {
    id: "lab-cks-1",
    cert: "CKS",
    domain: "Minimize Microservice Vulnerabilities",
    weight: "High Weight (Microservices 20%)",
    timeTarget: "12 min",
    title: "Encrypt Secrets at Rest in etcd (`secretbox` / `aesgcm`) & Prove Ciphertext",
    scenario: "Configure `kube-apiserver` to encrypt all Secrets at rest in etcd using the recommended local provider `secretbox` (or `aesgcm` / `aescbc` if specifically requested) with a 32-byte key named `key1`, keeping `identity: {}` LAST as read fallback. Re-encrypt all existing Secrets across all namespaces and verify a new Secret is stored as ciphertext in etcd.",
    hint: "Back up `/etc/kubernetes/manifests/kube-apiserver.yaml` to `/root/` FIRST! Add BOTH `--encryption-provider-config` AND the hostPath volume+volumeMount. Remember `k get secrets -A -o json | k replace -f -`.",
    solution: String.raw`cp /etc/kubernetes/manifests/kube-apiserver.yaml /root/kube-apiserver.yaml.bak
mkdir -p /etc/kubernetes/enc
KEY=$(head -c 32 /dev/urandom | base64)

cat <<EOF > /etc/kubernetes/enc/enc.yaml
apiVersion: apiserver.config.k8s.io/v1
kind: EncryptionConfiguration
resources:
  - resources:
      - secrets
    providers:
      - secretbox:
          keys:
            - name: key1
              secret: $KEY
      - identity: {}
EOF

# Edit /etc/kubernetes/manifests/kube-apiserver.yaml:
#   - --encryption-provider-config=/etc/kubernetes/enc/enc.yaml
#   volumeMounts: { name: enc, mountPath: /etc/kubernetes/enc, readOnly: true }
#   volumes: { name: enc, hostPath: { path: /etc/kubernetes/enc, type: DirectoryOrCreate } }

# Wait ~30s for apiserver restart, then re-encrypt existing secrets:
kubectl get secrets -A -o json | kubectl replace -f -`,
    verify: String.raw`kubectl create secret generic enc-test --from-literal=pass=supersecret
ETCDCTL_API=3 etcdctl get /registry/secrets/default/enc-test \
  --endpoints=https://127.0.0.1:2379 \
  --cacert=/etc/kubernetes/pki/etcd/ca.crt \
  --cert=/etc/kubernetes/pki/etcd/server.crt \
  --key=/etc/kubernetes/pki/etcd/server.key | strings | head -n 3
# Must start with k8s:enc:secretbox:v1:key1 and NOT show 'supersecret'!`
  },
  {
    id: "lab-cks-2",
    cert: "CKS",
    domain: "Monitoring, Logging & Runtime",
    weight: "High Weight (Monitoring & Runtime 20%)",
    timeTarget: "12 min",
    title: "Configure Kubernetes API Audit Logging with Least-Exposure Policy",
    scenario: "Create an Audit Policy at `/etc/kubernetes/audit/policy.yaml` that: (1) logs `secrets` at `Metadata` level, (2) logs `pods` and `deployments` in namespace `prod` at `RequestResponse` level, (3) ignores `system:kube-proxy` (`None`), and (4) logs everything else at `Metadata`. Enable audit logging on `kube-apiserver` writing to `/var/log/kubernetes/audit/audit.log` (`maxage=30`, `maxbackup=10`, `maxsize=100`).",
    hint: "Mount BOTH `/etc/kubernetes/audit` (`readOnly: true`) AND `/var/log/kubernetes/audit` (`readOnly: false`) into `kube-apiserver.yaml`!",
    solution: String.raw`cp /etc/kubernetes/manifests/kube-apiserver.yaml /root/kube-apiserver-audit.bak
mkdir -p /etc/kubernetes/audit /var/log/kubernetes/audit

cat <<'EOF' > /etc/kubernetes/audit/policy.yaml
apiVersion: audit.k8s.io/v1
kind: Policy
omitStages:
  - "RequestReceived"
rules:
  - level: Metadata
    resources:
    - group: ""
      resources: ["secrets"]
  - level: RequestResponse
    namespaces: ["prod"]
    resources:
    - group: ""
      resources: ["pods"]
    - group: "apps"
      resources: ["deployments"]
  - level: None
    users: ["system:kube-proxy"]
  - level: Metadata
EOF

# Add to /etc/kubernetes/manifests/kube-apiserver.yaml:
#   - --audit-policy-file=/etc/kubernetes/audit/policy.yaml
#   - --audit-log-path=/var/log/kubernetes/audit/audit.log
#   - --audit-log-maxage=30
#   - --audit-log-maxbackup=10
#   - --audit-log-maxsize=100
# Plus volumeMounts & hostPath volumes for /etc/kubernetes/audit (RO) and /var/log/kubernetes/audit (RW)`,
    verify: String.raw`kubectl get secrets -A >/dev/null
tail -n 20 /var/log/kubernetes/audit/audit.log | grep '"resource":"secrets"'`
  },
  {
    id: "lab-cks-3",
    cert: "CKS",
    domain: "Supply Chain Security",
    weight: "High Weight (Supply Chain 20%)",
    timeTarget: "12 min",
    title: "Trivy Pod Audit & Cleanup + Approved Image SBOM + Fail-Closed ImagePolicyWebhook",
    scenario: "Part A: Inspect every Pod in namespace `apps` (both `containers` and `initContainers`) with Trivy, delete any Pod using an image with `CRITICAL` CVEs, and export an SPDX JSON SBOM of the surviving approved Pod's image to `/tmp/approved.spdx.json` (using `trivy` or `bom`). Part B: Enable `ImagePolicyWebhook` on `kube-apiserver` pointing to `/etc/kubernetes/epconfig/admission_config.json` with `defaultAllow: false`.",
    hint: "Use `trivy image --severity CRITICAL --exit-code 1 --quiet <img >` in a loop over `<pod> <images>` to spot and delete vulnerable pods, then read the remaining pod's image for SBOM generation!",
    solution: String.raw`# Part A: Find & delete pods running images with CRITICAL CVEs (containers + initContainers)
kubectl get pods -n apps -o jsonpath='{range .items[*]}{.metadata.name}{"|"}{.spec.containers[*].image}{" "}{.spec.initContainers[*].image}{"\n"}{end}' \
| while IFS='|' read -r pod imgs; do
    for img in $imgs; do
      if ! trivy image --severity CRITICAL --exit-code 1 --quiet "$img" >/dev/null 2>&1; then
        echo "CRITICAL CVE in pod/$pod ($img) -> deleting"
        kubectl delete pod "$pod" -n apps
        break
      fi
    done
  done

# Generate SPDX JSON SBOM from the namespace's surviving approved Pod image
APPROVED_IMG=$(kubectl get pods -n apps -o jsonpath='{.items[0].spec.containers[0].image}')
trivy image --format spdx-json -o /tmp/approved.spdx.json "$APPROVED_IMG"
# Or with Kubernetes SIG 'bom' CLI (docs allowed in CKS!):
# bom generate --image "$APPROVED_IMG" --format json --output /tmp/approved.spdx.json

# Part B: Ensure defaultAllow: false in /etc/kubernetes/epconfig/admission_config.json
# Edit /etc/kubernetes/manifests/kube-apiserver.yaml:
#   - --enable-admission-plugins=NodeRestriction,ImagePolicyWebhook
#   - --admission-control-config-file=/etc/kubernetes/epconfig/admission_config.json
#   + volumeMount & hostPath volume for /etc/kubernetes/epconfig (readOnly: true)`,
    verify: String.raw`kubectl get pods -n apps                      # only clean pods remain
ls -lh /tmp/approved.spdx.json && head -n 10 /tmp/approved.spdx.json
kubectl run blocked-test --image=nginx:latest # expect Error from server (Forbidden)`
  },
  {
    id: "lab-cks-4",
    cert: "CKS",
    domain: "Monitoring, Logging & Runtime",
    weight: "High Weight (Monitoring & Runtime 20%)",
    timeTarget: "10 min",
    title: "Modern Falco (`falco-modern-bpf` & `override:` Syntax) + Rogue Pod Triage",
    scenario: "Check which Falco unit runs on the node (`falco-modern-bpf` or `falco`). In `/etc/falco/falco_rules.local.yaml`, use the modern `override:` block on `Read sensitive file untrusted` (or add a custom rule) so alerts output `%evt.time,%user.uid,%proc.name,%k8s.pod.name,%k8s.ns.name,%fd.name` with priority `CRITICAL`. Validate with `falco -V`, restart the active Falco unit, and identify the offending pod in the journal.",
    hint: "Run `systemctl list-units '*falco*'` first so you restart the right unit (`falco-modern-bpf` vs `falco`). Always run `falco -V /etc/falco/falco_rules.local.yaml` before restarting.",
    solution: String.raw`systemctl list-units '*falco*'

cat <<'EOF' >> /etc/falco/falco_rules.local.yaml
- rule: Read sensitive file untrusted
  output: >
    %evt.time,%user.uid,%proc.name,%k8s.pod.name,%k8s.ns.name,%fd.name
  priority: CRITICAL
  override:
    output: replace
    priority: replace
EOF

falco -V /etc/falco/falco_rules.local.yaml
FALCO_UNIT=$(systemctl list-units --type=service --no-legend '*falco*' | awk '{print $1}' | head -n 1)
[ -z "$FALCO_UNIT" ] && FALCO_UNIT="falco"
systemctl restart "$FALCO_UNIT"
journalctl -u "$FALCO_UNIT" -n 30 --no-pager`,
    verify: String.raw`systemctl list-units '*falco*'
journalctl -u falco-modern-bpf -u falco --since "2 min ago" --no-pager | grep -E "shadow|passwd"`
  },
  {
    id: "lab-cks-5",
    cert: "CKS",
    domain: "System Hardening",
    weight: "Medium Weight (System Hardening 10%)",
    timeTarget: "10 min",
    title: "Enforce PSA Restricted + AppArmor Profile (Verified via `/proc/1/attr/current`)",
    scenario: "Enforce `restricted` Pod Security Admission on namespace `secure-app`. Load the AppArmor profile `/etc/apparmor.d/deny-write` (profile name `deny-write`) onto the worker node, then deploy a compliant Pod `hardened-web` running as UID 10001 with `readOnlyRootFilesystem: true`, a writable `emptyDir` mounted at `/scratch`, `allowPrivilegeEscalation: false`, `drop: [ALL]`, `seccompProfile: RuntimeDefault`, `appArmorProfile: Localhost (deny-write)`, and `automountServiceAccountToken: false`. Prove AppArmor itself is enforcing.",
    hint: "Testing `touch /tmp/x` on a `readOnlyRootFilesystem: true` pod proves nothing about AppArmor! Prove AppArmor enforcement by reading `/proc/1/attr/current` AND trying `touch /scratch/x` on the writable `emptyDir`.",
    solution: String.raw`# On worker node:
apparmor_parser -q /etc/apparmor.d/deny-write
aa-status | grep deny-write

# On control plane:
kubectl create ns secure-app --dry-run=client -o yaml | kubectl apply -f -
kubectl label ns secure-app \
  pod-security.kubernetes.io/enforce=restricted \
  pod-security.kubernetes.io/warn=restricted --overwrite

cat <<'EOF' | kubectl apply -f -
apiVersion: v1
kind: Pod
metadata:
  name: hardened-web
  namespace: secure-app
spec:
  automountServiceAccountToken: false
  volumes:
  - name: scratch
    emptyDir: {}
  securityContext:
    runAsNonRoot: true
    runAsUser: 10001
    seccompProfile:
      type: RuntimeDefault
  containers:
  - name: web
    image: busybox:1.36
    command: ["sh", "-c", "sleep 3600"]
    volumeMounts:
    - name: scratch
      mountPath: /scratch
    securityContext:
      allowPrivilegeEscalation: false
      readOnlyRootFilesystem: true
      capabilities:
        drop: ["ALL"]
      appArmorProfile:
        type: Localhost
        localhostProfile: deny-write
EOF`,
    verify: String.raw`kubectl get pod hardened-web -n secure-app
kubectl exec -n secure-app hardened-web -- cat /proc/1/attr/current  # MUST show: deny-write (enforce)
kubectl exec -n secure-app hardened-web -- touch /scratch/x          # Permission denied by AppArmor on writable volume!`
  },
  {
    id: "lab-cks-6",
    cert: "CKS",
    domain: "Cluster Setup",
    weight: "High Weight (Cluster Setup 15% + Hardening 15%)",
    timeTarget: "10 min",
    title: "CIS kube-bench + Istio (`security.istio.io/v1`) STRICT mTLS + Metadata Block + Ingress TLS",
    scenario: "Run `kube-bench` and fix kubelet `readOnlyPort: 0`, `authentication.anonymous.enabled: false`, and `authorization.mode: Webhook` (note: do NOT break apiserver `/livez` probes with `--anonymous-auth=false`!). Enforce Istio `PeerAuthentication` (`security.istio.io/v1`) with `STRICT` mTLS in namespace `payments`, block egress to `169.254.169.254/32`, and verify an HTTPS Ingress with `curl -k --resolve`.",
    hint: "Restart `kubelet` after editing `/var/lib/kubelet/config.yaml`. Use GA `apiVersion: security.istio.io/v1` for `PeerAuthentication`.",
    solution: String.raw`# 1. Run kube-bench & audit targets
kube-bench run --targets master,node

# 2. Istio STRICT mTLS (GA security.istio.io/v1) + Metadata Egress Block
kubectl label ns payments istio-injection=enabled --overwrite
cat <<'EOF' | kubectl apply -f -
apiVersion: security.istio.io/v1
kind: PeerAuthentication
metadata:
  name: default
  namespace: payments
spec:
  mtls:
    mode: STRICT
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: block-metadata
  namespace: payments
spec:
  podSelector: {}
  policyTypes: [Egress]
  egress:
  - to:
    - ipBlock:
        cidr: 0.0.0.0/0
        except:
        - 169.254.169.254/32
EOF`,
    verify: String.raw`kube-bench run --targets node | grep -E "anonymous|read-only-port|authorization"
kubectl get peerauthentication,netpol -n payments
curl -kv --resolve pay.example.com:443:<INGRESS_IP> https://pay.example.com/`
  },
  {
    id: "lab-cks-7",
    cert: "CKS",
    domain: "Cluster Setup",
    weight: "High Weight (Cluster Setup 15% + Supply Chain 20%)",
    timeTarget: "12 min",
    title: "CiliumNetworkPolicy (L7 HTTP) + ValidatingAdmissionPolicy Registry Allowlist + Short-Lived Token",
    scenario: "Part A: In namespace `prod`, create a `CiliumNetworkPolicy` (`cilium.io/v2`) on pods labeled `app=api` allowing ingress ONLY from pods labeled `app=web` on TCP port `8080` with L7 HTTP `GET /health` only. Part B: Create a `ValidatingAdmissionPolicy` + Binding denying any Pod in namespaces labeled `policy=strict` whose container images do not start with `registry.internal/`. Part C: Mint a 10-minute short-lived token for `api-sa` in `prod`.",
    hint: "In `CiliumNetworkPolicy`, `port:` must be a string (`\"8080\"`). In CEL, use `object.spec.containers.all(c, c.image.startsWith('registry.internal/'))`. Use `kubectl create token`.",
    solution: String.raw`# Part A: CiliumNetworkPolicy L7 HTTP
cat <<'EOF' | kubectl apply -f -
apiVersion: cilium.io/v2
kind: CiliumNetworkPolicy
metadata:
  name: api-l7-health
  namespace: prod
spec:
  endpointSelector:
    matchLabels:
      app: api
  ingress:
  - fromEndpoints:
    - matchLabels:
        app: web
    toPorts:
    - ports:
      - port: "8080"
        protocol: TCP
      rules:
        http:
        - method: "GET"
          path: "/health"
EOF

# Part B: ValidatingAdmissionPolicy + Binding
cat <<'EOF' | kubectl apply -f -
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicy
metadata:
  name: restrict-registry
spec:
  failurePolicy: Fail
  matchConstraints:
    resourceRules:
    - apiGroups: [""]
      apiVersions: ["v1"]
      operations: ["CREATE", "UPDATE"]
      resources: ["pods"]
  validations:
  - expression: "object.spec.containers.all(c, c.image.startsWith('registry.internal/'))"
    message: "Only registry.internal/ images are allowed"
---
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicyBinding
metadata:
  name: restrict-registry-binding
spec:
  policyName: restrict-registry
  validationActions: [Deny]
  matchResources:
    namespaceSelector:
      matchLabels:
        policy: strict
EOF

# Part C: Short-lived ServiceAccount token
kubectl create token api-sa -n prod --duration=10m`,
    verify: String.raw`kubectl get cnp api-l7-health -n prod
kubectl get validatingadmissionpolicy,validatingadmissionpolicybinding
kubectl run bad-img -n prod --image=nginx:latest   # expect Denied if prod has label policy=strict`
  }
];
