window.EXAM_DATA = window.EXAM_DATA || {};

window.EXAM_DATA.labs = [
  // ==================== LFCS HANDS-ON DRILLS ====================
  {
    id: "lab-lfcs-1",
    cert: "LFCS",
    domain: "Storage",
    weight: "High Weight (Storage 20%)",
    timeTarget: "10 min",
    title: "Provision & Online-Extend an LVM XFS Volume Persistently",
    scenario: "A new 4 GiB disk `/dev/sdb` is attached. Create a Volume Group named `vg_prod`, a 2 GiB Logical Volume `lv_db` formatted with XFS, and mount it persistently by UUID at `/srv/db`. Then extend `lv_db` by an additional 1 GiB online without unmounting.",
    hint: "Use `pvcreate` -> `vgcreate` -> `lvcreate` -> `mkfs.xfs` -> `blkid` into `/etc/fstab` -> `mount -a` -> `lvextend -r -L +1G`.",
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
    hint: "Use `chmod 2770`, `setfacl -m` AND `setfacl -d -m` (default ACL for future files), and `visudo -f /etc/sudoers.d/alice`.",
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
    scenario: "Create a systemd service `/etc/systemd/system/healthbeat.service` running `/bin/sh -c 'while true; do date >> /var/log/healthbeat.log; sleep 10; done'` that auto-restarts 3 seconds after failure and starts automatically at boot. Also persistently enable IPv4 forwarding (`net.ipv4.ip_forward = 1`) and raise `vm.swappiness = 10`.",
    hint: "Remember `systemctl daemon-reload` and `systemctl enable --now`. Persist sysctl params in `/etc/sysctl.d/99-exam.conf` and reload with `sysctl --system`.",
    solution: String.raw`cat <<'EOF' > /etc/systemd/system/healthbeat.service
[Unit]
Description=Healthbeat Logger
After=network.target

[Service]
Type=simple
ExecStart=/bin/sh -c 'while true; do date >> /var/log/healthbeat.log; sleep 10; done'
Restart=on-failure
RestartSec=3s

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
    title: "Firewall Port Redirection, OpenSSH Hardening & Chrony Verification",
    scenario: "Harden SSH so root login and password auth are disabled without breaking key-based auth. Configure the active firewall (firewalld or ufw) to allow TCP 22 and 443 and redirect incoming TCP 8080 to local port 80 persistently. Verify NTP time synchronization.",
    hint: "Validate SSH config with `sshd -t` BEFORE reloading! On firewalld use `--permanent --add-forward-port` + `--reload`.",
    solution: String.raw`# 1. SSH hardening drop-in
cat <<'EOF' > /etc/ssh/sshd_config.d/99-hardening.conf
PermitRootLogin no
PasswordAuthentication no
PubkeyAuthentication yes
EOF
sshd -t && systemctl reload sshd

# 2. Firewalld example (use ufw / nft if Ubuntu)
firewall-cmd --permanent --add-service=ssh
firewall-cmd --permanent --add-service=https
firewall-cmd --permanent --add-forward-port=port=8080:proto=tcp:toport=80
firewall-cmd --reload

# 3. Verify NTP
chronyc sources -v
timedatectl status`,
    verify: String.raw`sshd -T | grep -E 'permitrootlogin|passwordauthentication'
firewall-cmd --list-all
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
    hint: "Run `lsof +L1` to find unlinked open files; reload/restart that service (or truncate `/proc/<pid>/fd/<fd>`). Then create `/swapfile` with `chmod 600`, `mkswap`, `swapon`, and `/etc/fstab`.",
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

  // ==================== CKA HANDS-ON DRILLS ====================
  {
    id: "lab-cka-1",
    cert: "CKA",
    domain: "Cluster Architecture",
    weight: "High Weight (~8–10%)",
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
    weight: "High Weight (2025/2026 CKA)",
    timeTarget: "10 min",
    title: "Migrate Ingress to Gateway API (Gateway + HTTPRoute Canary Split)",
    scenario: "In namespace `shop`, an existing `GatewayClass` named `nginx` is installed. Create a `Gateway` named `shop-gw` listening on HTTP port 80 for hostname `shop.example.com`. Create an `HTTPRoute` named `shop-route` that routes `/api` traffic 80% to service `api-v1:80` and 20% to `api-v2:80`.",
    hint: "Use `apiVersion: gateway.networking.k8s.io/v1`. Reference `shop-gw` in `parentRefs` and set `weight: 80` and `weight: 20` under `backendRefs`.",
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
        value: /api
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
    weight: "High Weight (2025/2026 CKA)",
    timeTarget: "8 min",
    title: "Deploy with Helm Values Override & Patch with Kustomize Overlay",
    scenario: "Part A: Add the `bitnami` Helm repo, install `bitnami/nginx` as release `frontend` in namespace `web` (create if missing) with `replicaCount=3` and `service.type=ClusterIP`. Part B: Given a Kustomize `base/` directory containing a Deployment `api`, create `overlays/prod/kustomization.yaml` setting `namespace: prod`, image tag `nginx:1.27`, and `replicas: 4`, then apply it.",
    hint: "`helm upgrade --install ... --create-namespace --set ...`, and `kubectl apply -k overlays/prod`.",
    solution: String.raw`# Part A: Helm
helm repo add bitnami https://charts.bitnami.com/bitnami
helm repo update
helm upgrade --install frontend bitnami/nginx \
  -n web --create-namespace \
  --set replicaCount=3 \
  --set service.type=ClusterIP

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
kubectl apply -k overlays/prod`,
    verify: String.raw`helm list -n web
kubectl get deploy,svc -n web
kubectl get deploy api -n prod -o wide`
  },
  {
    id: "lab-cka-4",
    cert: "CKA",
    domain: "Workloads & Scheduling",
    weight: "Medium Weight (Workloads 15%)",
    timeTarget: "8 min",
    title: "HPA v2 Autoscaling with Scale-Down Stabilization & Sidecar Log Shipper",
    scenario: "In namespace `prod`, ensure Deployment `checkout` has `requests.cpu: 100m`, then create an `autoscaling/v2` HorizontalPodAutoscaler named `checkout-hpa` targeting 50% average CPU utilization (`minReplicas: 2`, `maxReplicas: 6`, scaleDown `stabilizationWindowSeconds: 120`). Also add a sidecar container to Pod `logger` sharing an `emptyDir` at `/var/log/app` that tails `/var/log/app/app.log`.",
    hint: "HPA needs `requests.cpu` on the Deployment to calculate utilization! Generate baseline HPA YAML with `k autoscale deploy checkout --cpu-percent=50 --min=2 --max=6 $do` then add `behavior.scaleDown`.",
    solution: String.raw`cat <<'EOF' | kubectl apply -f -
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
EOF`,
    verify: String.raw`kubectl get hpa checkout-hpa -n prod    # verify TARGETS shows e.g. 5%/50%, NOT <unknown>
kubectl describe hpa checkout-hpa -n prod`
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
    title: "Full Node NotReady & kubeadm Worker Upgrade Recovery",
    scenario: "Worker node `node01` is `NotReady`. Diagnose why `kubelet` is failing (e.g., stopped service, wrong path in `/etc/kubernetes/kubelet.conf`, or disabled containerd), recover it to `Ready`, then safely drain `node01`, upgrade `kubeadm`, `kubelet`, and `kubectl` to the control plane's target minor version, and uncordon it.",
    hint: "SSH to `node01`: `systemctl status kubelet containerd`, `journalctl -u kubelet -n 40`. After recovery, follow: drain -> unhold/install kubeadm -> `kubeadm upgrade node` -> unhold/install kubelet & kubectl -> daemon-reload + restart kubelet -> uncordon.",
    solution: String.raw`# On node01 (recovery):
systemctl status containerd kubelet --no-pager
journalctl -u kubelet -n 40 --no-pager
systemctl enable --now containerd kubelet

# On controlplane (drain):
kubectl drain node01 --ignore-daemonsets --delete-emptydir-data

# On node01 (upgrade to e.g. 1.32.2):
apt-get update
apt-mark unhold kubeadm && apt-get install -y kubeadm='1.32.2-*' && apt-mark hold kubeadm
kubeadm upgrade node
apt-mark unhold kubelet kubectl && apt-get install -y kubelet='1.32.2-*' kubectl='1.32.2-*' && apt-mark hold kubelet kubectl
systemctl daemon-reload && systemctl restart kubelet

# On controlplane (uncordon):
kubectl uncordon node01`,
    verify: String.raw`kubectl get nodes -o wide   # node01 shows Ready & updated VERSION, no SchedulingDisabled`
  },

  // ==================== CKS HANDS-ON DRILLS ====================
  {
    id: "lab-cks-1",
    cert: "CKS",
    domain: "Minimize Microservice Vulnerabilities",
    weight: "High Weight (Microservices 20%)",
    timeTarget: "12 min",
    title: "Encrypt Secrets at Rest in etcd & Prove Ciphertext Storage",
    scenario: "Configure `kube-apiserver` to encrypt all Secrets at rest in etcd using `aescbc` with a newly generated 32-byte key named `key1`, while keeping `identity: {}` as fallback so existing secrets remain readable. Re-encrypt all existing Secrets across all namespaces and verify a secret is no longer plaintext in etcd.",
    hint: "Back up `/etc/kubernetes/manifests/kube-apiserver.yaml` FIRST! Add BOTH the `--encryption-provider-config` flag AND the hostPath volume+volumeMount. Remember `k get secrets -A -o json | k replace -f -`.",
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
      - aescbc:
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
# Must start with k8s:enc:aescbc:v1:key1 and NOT show 'supersecret'!`
  },
  {
    id: "lab-cks-2",
    cert: "CKS",
    domain: "Monitoring, Logging & Runtime",
    weight: "High Weight (Monitoring & Runtime 20%)",
    timeTarget: "12 min",
    title: "Configure Kubernetes API Audit Logging with Least-Exposure Policy",
    scenario: "Create an Audit Policy at `/etc/kubernetes/audit/policy.yaml` that: (1) logs `secrets` at `Metadata` level, (2) logs `deployments` and `pods` in namespace `prod` at `RequestResponse` level, (3) ignores `system:kube-proxy` (`None`), and (4) logs everything else at `Metadata`. Enable audit logging on `kube-apiserver` writing to `/var/log/kubernetes/audit/audit.log` (`maxage=30`, `maxbackup=10`, `maxsize=100`).",
    hint: "Mount BOTH `/etc/kubernetes/audit` (readOnly: true) AND `/var/log/kubernetes/audit` (readOnly: false) into `kube-apiserver.yaml`!",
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
# Plus volumeMounts & hostPath volumes for /etc/kubernetes/audit and /var/log/kubernetes/audit`,
    verify: String.raw`kubectl get secrets -A >/dev/null
tail -n 20 /var/log/kubernetes/audit/audit.log | grep '"resource":"secrets"'`
  },
  {
    id: "lab-cks-3",
    cert: "CKS",
    domain: "Supply Chain Security",
    weight: "High Weight (Supply Chain 20%)",
    timeTarget: "10 min",
    title: "ImagePolicyWebhook Fail-Closed + Trivy CVE & SPDX SBOM Audit",
    scenario: "Part A: Scan all pods in namespace `apps` with Trivy, delete any pod running an image with `CRITICAL` CVEs, and export an SPDX JSON SBOM of the approved image to `/tmp/approved.spdx.json`. Part B: Enable `ImagePolicyWebhook` on `kube-apiserver` pointing to `/etc/kubernetes/epconfig/admission_config.json` with `defaultAllow: false` (implicit deny).",
    hint: "Check both `defaultAllow: false` in `admission_config.json` AND `--enable-admission-plugins` + `--admission-control-config-file` + hostPath volumeMount in `kube-apiserver.yaml`.",
    solution: String.raw`# Part A: Scan & SBOM
for img in $(kubectl get pods -n apps -o jsonpath='{.items[*].spec.containers[*].image}'); do
  echo "=== $img ==="
  trivy image --severity CRITICAL --quiet "$img"
done
trivy image --format spdx-json -o /tmp/approved.spdx.json alpine:3.20

# Part B: Ensure defaultAllow: false in /etc/kubernetes/epconfig/admission_config.json
# Edit /etc/kubernetes/manifests/kube-apiserver.yaml:
#   - --enable-admission-plugins=NodeRestriction,ImagePolicyWebhook
#   - --admission-control-config-file=/etc/kubernetes/epconfig/admission_config.json
#   + volumeMount & hostPath volume for /etc/kubernetes/epconfig (readOnly: true)`,
    verify: String.raw`ls -lh /tmp/approved.spdx.json
kubectl run blocked-test --image=nginx:latest   # expect Error from server (Forbidden)`
  },
  {
    id: "lab-cks-4",
    cert: "CKS",
    domain: "Monitoring, Logging & Runtime",
    weight: "High Weight (Monitoring & Runtime 20%)",
    timeTarget: "10 min",
    title: "Falco Runtime Detection, Rule Tuning & Rogue Pod Forensics",
    scenario: "Write a custom Falco rule in `/etc/falco/falco_rules.local.yaml` that detects any container process opening `/etc/shadow` or `/etc/passwd` for reading and outputs `%evt.time,%user.uid,%proc.name,%k8s.pod.name,%k8s.ns.name`. Validate and restart Falco, then identify which running pod triggers the alert and terminate its Deployment.",
    hint: "Validate syntax with `falco -V /etc/falco/falco_rules.local.yaml` before `systemctl restart falco`. Watch alerts with `journalctl -u falco -f`.",
    solution: String.raw`cat <<'EOF' >> /etc/falco/falco_rules.local.yaml
- rule: Container Sensitive Account File Read
  desc: Alert when a container reads /etc/shadow or /etc/passwd
  condition: >
    open_read and container and fd.name in (/etc/shadow, /etc/passwd)
  output: >
    %evt.time,%user.uid,%proc.name,%k8s.pod.name,%k8s.ns.name
  priority: CRITICAL
  tags: [filesystem, cks]
EOF

falco -V /etc/falco/falco_rules.local.yaml
systemctl restart falco
journalctl -u falco -n 30 --no-pager`,
    verify: String.raw`systemctl is-active falco
journalctl -u falco --since "2 min ago" | grep -E "shadow|passwd"`
  },
  {
    id: "lab-cks-5",
    cert: "CKS",
    domain: "System Hardening",
    weight: "High Weight (System Hardening 15%)",
    timeTarget: "10 min",
    title: "Enforce PSA Restricted + AppArmor Profile + Non-Root Read-Only Pod",
    scenario: "Enforce the `restricted` Pod Security Standard on namespace `secure-app`. Load the AppArmor profile `/etc/apparmor.d/deny-write` (profile name `deny-write`) onto the worker node, then deploy a compliant Pod `hardened-web` running as non-root UID 10001 with `readOnlyRootFilesystem: true`, `allowPrivilegeEscalation: false`, `drop: [ALL]`, `seccompProfile: RuntimeDefault`, `appArmorProfile: Localhost (deny-write)`, and `automountServiceAccountToken: false`.",
    hint: "Load AppArmor on the worker node with `apparmor_parser -q /etc/apparmor.d/deny-write`. Use K8s 1.30+ native `securityContext.appArmorProfile`.",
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
  securityContext:
    runAsNonRoot: true
    runAsUser: 10001
    seccompProfile:
      type: RuntimeDefault
  containers:
  - name: web
    image: busybox:1.36
    command: ["sh", "-c", "sleep 3600"]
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
kubectl exec -n secure-app hardened-web -- id             # uid=10001
kubectl exec -n secure-app hardened-web -- touch /tmp/x   # Read-only / Permission denied`
  },
  {
    id: "lab-cks-6",
    cert: "CKS",
    domain: "Cluster Setup",
    weight: "High Weight (Cluster Setup + Hardening 25%)",
    timeTarget: "10 min",
    title: "CIS kube-bench Remediation + Istio STRICT mTLS + Metadata Block",
    scenario: "Run `kube-bench` and fix: (1) kube-apiserver `--profiling=false`, (2) kubelet `readOnlyPort: 0` & `authentication.anonymous.enabled: false`. Then enforce Istio `PeerAuthentication` with `STRICT` mTLS in namespace `payments`, and apply an egress NetworkPolicy blocking the node metadata endpoint `169.254.169.254/32`.",
    hint: "Restart `kubelet` after editing `/var/lib/kubelet/config.yaml`. Use `ipBlock` with `cidr: 0.0.0.0/0` and `except: [169.254.169.254/32]`.",
    solution: String.raw`# 1. Run kube-bench & verify targets
kube-bench run --targets master,node

# 2. Istio STRICT mTLS + Metadata Egress Block
kubectl label ns payments istio-injection=enabled --overwrite
cat <<'EOF' | kubectl apply -f -
apiVersion: security.istio.io/v1beta1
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
    verify: String.raw`kube-bench run --targets master,node | grep -E "profiling|anonymous|read-only-port"
kubectl get peerauthentication,netpol -n payments`
  }
];
