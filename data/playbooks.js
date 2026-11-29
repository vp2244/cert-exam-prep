window.EXAM_DATA = window.EXAM_DATA || {};

window.EXAM_DATA.playbooks = [
  // ==================== LFCS PLAYBOOKS ====================
  {
    id: "pb-linux-disk",
    cert: "LFCS",
    domain: "Storage",
    title: "Linux Disk, Inode & Deleted-File Triage",
    trigger: "'No space left on device' errors, failing writes, or full /var filesystem.",
    commands: String.raw`# 1. Check both block space AND inode exhaustion
df -hT /var
df -i /var

# 2. Find top directories without crossing mount points (-x)
du -xhd1 /var | sort -h

# 3. Find largest individual files on same filesystem
find /var/log -xdev -type f -printf '%s %p\n' | sort -nr | head -10

# 4. Catch unlinked (deleted) files still held open by running processes
lsof +L1

# 5. Safely truncate an active log without breaking open file descriptors
truncate -s 0 /var/log/huge.log

# 6. Verify disk relief & service health
df -h /var && systemctl --failed`,
    deepDive: "In Linux, a file's disk blocks are only freed when BOTH its directory link count reaches 0 AND no process holds an open file descriptor to its inode. Running `rm` on an actively written log frees the filename, not the blocks — either `truncate -s 0` or restart/HUP the owning daemon.",
    traps: "Forgetting `-x` on `du` or `-xdev` on `find` causes you to scan mounted network/proc filesystems and misattribute disk usage. Never run `rm -rf /var/log/*` — some services crash if their log subdirectory disappears.",
    docLabel: "DigitalOcean: Finding large files in Linux",
    docUrl: "https://www.digitalocean.com/community/tutorials/how-to-find-large-files-and-directories-in-linux"
  },
  {
    id: "pb-linux-lvm",
    cert: "LFCS",
    domain: "Storage",
    title: "LVM Creation, Online Extension & Persistent fstab",
    trigger: "Provisioning flexible storage, adding a new disk to a Volume Group, or growing a mounted filesystem.",
    commands: String.raw`# 1. Inspect block devices & existing LVM layout
lsblk -f
pvs && vgs && lvs

# 2. Initialize Physical Volume -> Volume Group -> Logical Volume
pvcreate /dev/sdb
vgcreate vg_data /dev/sdb
lvcreate -L 2G -n lv_app vg_data

# 3. Format and mount persistently by UUID
mkfs.xfs /dev/vg_data/lv_app
mkdir -p /mnt/app
UUID=$(blkid -s UUID -o value /dev/vg_data/lv_app)
echo "UUID=$UUID /mnt/app xfs defaults 0 0" >> /etc/fstab
findmnt --verify && mount -a

# 4. Add another disk and grow LV + filesystem online in ONE command (-r)
pvcreate /dev/sdc
vgextend vg_data /dev/sdc
lvextend -r -L +1G /dev/vg_data/lv_app
# Or consume 100% of remaining VG free space:
lvextend -r -l +100%FREE /dev/vg_data/lv_app`,
    deepDive: "LVM decouples logical block devices from physical disks via three layers: Physical Volumes (PVs) -> pooled into Volume Groups (VGs) -> carved into Logical Volumes (LVs). Passing `-r` (`--resizefs`) to `lvextend` automatically invokes `resize2fs` (ext4) or `xfs_growfs` (XFS).",
    traps: "XFS CANNOT be shrunk — only grown! Also, always test `/etc/fstab` with `mount -a` and `findmnt --verify` immediately; a typo in fstab drops the machine into emergency mode on reboot.",
    docLabel: "Red Hat LVM Administration Guide",
    docUrl: "https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/9/html/configuring_and_managing_logical_volumes/index"
  },
  {
    id: "pb-linux-systemd",
    cert: "LFCS",
    domain: "Operations Deployment",
    title: "systemd Custom Units, Drop-in Overrides & Recovery",
    trigger: "Failed daemon, creating a persistent custom service, or overriding service restart/environment settings.",
    commands: String.raw`# Triage failed services
systemctl --failed
systemctl status <unit> --no-pager -l
journalctl -u <unit> -n 50 --no-pager

# Create a custom unit at /etc/systemd/system/myapp.service
cat <<'EOF' > /etc/systemd/system/myapp.service
[Unit]
Description=My Background Worker
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=appuser
ExecStart=/usr/local/bin/myapp --port 8080
Restart=on-failure
RestartSec=5s

[Install]
WantedBy=multi-user.target
EOF

systemctl daemon-reload
systemctl enable --now myapp.service

# Non-destructive drop-in override for vendor units
systemctl edit nginx.service   # writes /etc/systemd/system/nginx.service.d/override.conf
systemctl cat nginx.service    # inspect merged effective config`,
    deepDive: "systemd loads units with precedence: `/etc/systemd/system/` (admin) > `/run/systemd/system/` (runtime) > `/usr/lib/systemd/system/` (vendor packages). Whenever you create or modify a unit file, `systemctl daemon-reload` is mandatory before systemd sees the changes.",
    traps: "Forgetting `systemctl enable` (unit starts now but doesn't start on reboot) vs `systemctl enable --now` (does both!). Also forgetting `systemctl daemon-reload` after editing a unit file.",
    docLabel: "DigitalOcean: Managing systemd services",
    docUrl: "https://www.digitalocean.com/community/tutorials/how-to-use-systemctl-to-manage-systemd-services-and-units"
  },
  {
    id: "pb-linux-users-acl",
    cert: "LFCS",
    domain: "Users and Groups",
    title: "Users, Special Bits (SUID/SGID/Sticky), Sudoers & POSIX ACLs",
    trigger: "Shared group directories, granular per-user permissions, password aging, or least-privilege sudo.",
    commands: String.raw`# Create user with supplementary group & login shell
useradd -m -s /bin/bash -G devops alice
passwd alice
chage -M 90 -W 7 alice   # max 90 days, warn 7 days

# Collaborative directory: SGID (2) inherits group, Sticky (1) blocks deleting others' files
mkdir -p /srv/team
chown :devops /srv/team
chmod 2770 /srv/team

# POSIX ACLs: grant bob read/execute on existing AND future files (default ACL -d)
setfacl -m u:bob:rx /srv/team
setfacl -d -m g:devops:rwx /srv/team
getfacl /srv/team

# Safe sudoers drop-in (NEVER edit /etc/sudoers without visudo!)
visudo -f /etc/sudoers.d/alice
# Example line: alice ALL=(root) NOPASSWD: /usr/bin/systemctl restart nginx
sudo -l -U alice`,
    deepDive: "Standard UNIX permissions only support one owner and one group. POSIX ACLs (`+` shown at the end of `ls -l` permissions like `drwxrwx---+`) allow arbitrary per-user and per-group entries, bounded by the ACL `mask`.",
    traps: "Using `usermod -G wheel alice` WITHOUT `-a` (`--append`) REMOVES Alice from all her previous supplementary groups! Always use `usermod -aG`.",
    docLabel: "ArchWiki: Access Control Lists",
    docUrl: "https://wiki.archlinux.org/title/Access_Control_Lists"
  },
  {
    id: "pb-linux-network-fw",
    cert: "LFCS",
    domain: "Networking",
    title: "Linux Networking, DNS, Firewalls (ufw/firewalld/nft) & Sysctl",
    trigger: "Blocked service port, broken DNS lookup, persistent kernel tuning, or NAT/port forwarding.",
    commands: String.raw`# Core network & socket diagnostics
ip -br addr
ip route
ss -tulpn
getent hosts api.internal     # follows /etc/nsswitch.conf (/etc/hosts then DNS)
dig +short @8.8.8.8 kubernetes.io

# Persistent kernel parameter (e.g., IP forwarding for routing/K8s)
cat <<'EOF' > /etc/sysctl.d/99-forwarding.conf
net.ipv4.ip_forward = 1
EOF
sysctl --system

# Firewall examples (use whichever firewall daemon is active!)
# 1) UFW (Ubuntu)
ufw allow 22/tcp && ufw allow 443/tcp && ufw enable && ufw status verbose
# 2) firewalld (RHEL/Rocky)
firewall-cmd --permanent --add-port=8080/tcp
firewall-cmd --permanent --add-forward-port=port=80:proto=tcp:toport=8080
firewall-cmd --reload && firewall-cmd --list-all
# 3) nftables inspect
nft list ruleset`,
    deepDive: "Network troubleshooting follows the stack: Layer 2/3 link & IP (`ip -br addr`), routing (`ip route get <dest>`), firewall (`nft list ruleset` / `ufw` / `firewall-cmd`), listening socket (`ss -tulpn`), and DNS (`getent` / `dig`).",
    traps: "Editing `firewall-cmd` without `--permanent` loses rules on reboot; adding `--permanent` without `--reload` leaves the active firewall unchanged! Always verify both runtime and permanent state.",
    docLabel: "Linux Networking Fundamentals",
    docUrl: "https://www.digitalocean.com/community/tutorials/an-introduction-to-networking-terminology-interfaces-and-protocols"
  },
  {
    id: "pb-linux-selinux-ssh",
    cert: "LFCS",
    domain: "Operations Deployment",
    title: "SELinux / AppArmor, OpenSSH Hardening & OpenSSL Certs",
    trigger: "Permission denied despite 755 permissions (MAC denial), SSH hardening, or generating/inspecting TLS certs.",
    commands: String.raw`# SELinux diagnostics & remediation (RHEL/Rocky)
getenforce
ls -Z /var/www/html
semanage fcontext -a -t httpd_sys_content_t "/srv/web(/.*)?"
restorecon -Rv /srv/web
setsebool -P httpd_can_network_connect on
ausearch -m avc -ts recent

# SSH safe hardening (/etc/ssh/sshd_config.d/99-hardening.conf)
# PermitRootLogin no | PasswordAuthentication no | PubkeyAuthentication yes
sshd -t && systemctl reload sshd

# OpenSSL self-signed cert & inspection
openssl req -x509 -newkey rsa:2048 -nodes -days 365 \
  -keyout server.key -out server.crt -subj "/CN=app.local"
openssl x509 -in server.crt -noout -subject -issuer -dates -ext subjectAltName`,
    deepDive: "Discretionary Access Control (rwx) runs first; Mandatory Access Control (SELinux or AppArmor) runs second. Even root can be blocked by SELinux if a process type (e.g., `httpd_t`) tries to read a file with the wrong type (`user_home_t`) or bind a non-standard port without `semanage port`.",
    traps: "Using `chcon` is temporary (wiped by `restorecon` or filesystem relabeling). For persistence across relabels, always register with `semanage fcontext -a` followed by `restorecon -Rv`.",
    docLabel: "Red Hat SELinux Troubleshooting",
    docUrl: "https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/9/html/using_selinux/troubleshooting-problems-related-to-selinux_using-selinux"
  },
  {
    id: "pb-linux-swap-nfs",
    cert: "LFCS",
    domain: "Storage",
    title: "Swap Management, NFS Mounts & Backup Archives (tar/rsync)",
    trigger: "Adding swap space, mounting remote NFS exports persistently, or creating verifiable system backups.",
    commands: String.raw`# Create & persist a 512MB swapfile
fallocate -l 512M /swapfile   # or: dd if=/dev/zero of=/swapfile bs=1M count=512
chmod 600 /swapfile
mkswap /swapfile
swapon /swapfile
echo "/swapfile none swap sw 0 0" >> /etc/fstab
swapon --show && free -h

# NFS client mount (use _netdev so boot waits for network!)
showmount -e nfs-server.local
mkdir -p /mnt/nfs
echo "nfs-server.local:/exports/data /mnt/nfs nfs defaults,_netdev 0 0" >> /etc/fstab
mount -a

# Tar archives (gzip -z, bzip2 -j, xz -J) & rsync sync
tar -czpf /tmp/etc-backup.tar.gz /etc
tar -tzf /tmp/etc-backup.tar.gz | head   # verify archive contents
rsync -avz --delete /srv/data/ /backup/data/`,
    deepDive: "Swap files must be `chmod 600` (owned by root) or `swapon` warns/rejects insecure permissions. Note: on Kubernetes nodes (CKA/CKS), swap must normally be DISABLED (`swapoff -a` + comment out swap in `/etc/fstab`) unless `NodeSwap` is explicitly configured.",
    traps: "Forgetting `_netdev` on NFS/network entries in `/etc/fstab` can hang system boot before the network interface comes up.",
    docLabel: "Ubuntu NFS & Storage Docs",
    docUrl: "https://ubuntu.com/server/docs/network-file-system-nfs"
  },

  // ==================== CKA PLAYBOOKS ====================
  {
    id: "pb-cka-workloads",
    cert: "CKA",
    domain: "Troubleshooting",
    title: "Kubernetes Failed Workload & Pending Pod Triage",
    trigger: "Pod stuck in Pending, CrashLoopBackOff, ImagePullBackOff, CreateContainerConfigError, or OOMKilled.",
    commands: String.raw`# 1. Overview & recent events sorted chronologically
k get pods -A -o wide
k get events -n <ns> --sort-by='.lastTimestamp'

# 2. Inspect exact status, exit code, and scheduler/kubelet events
k describe pod <pod> -n <ns>

# 3. Inspect crashed container logs (--previous) & multi-container logs (-c)
k logs <pod> -n <ns> -c <container> --previous

# 4. Check node capacity, taints, and resource pressure (for Pending)
k describe nodes | grep -A 5 -E "Name:|Taints:|Allocated resources:"

# 5. Quick ephemeral debug container (distroless pods without shells!)
k debug -it <pod> -n <ns> --image=busybox:1.36 --target=<container>`,
    deepDive: "Every Pod status tells you which component failed: **Pending** = `kube-scheduler` (taints, affinity, insufficient CPU/mem, unbound PVC); **ImagePullBackOff** = `kubelet`/registry auth/typo; **CreateContainerConfigError** = missing ConfigMap/Secret; **CrashLoopBackOff + Exit 137** = OOMKilled; **Exit 127/126** = bad command/permissions.",
    traps: "Running `k logs <pod>` on a CrashLoopBackOff container often shows nothing if it just restarted — always pass `--previous` (`-p`) to read the dying container's stderr.",
    docLabel: "Kubernetes Docs: Debugging Pods",
    docUrl: "https://kubernetes.io/docs/tasks/debug/debug-application/debug-pods/"
  },
  {
    id: "pb-cka-service-dns",
    cert: "CKA",
    domain: "Services & Networking",
    title: "Service, EndpointSlices & CoreDNS Troubleshooting",
    trigger: "Connection refused/timeout to a Service, empty endpoints, or DNS lookup failures inside Pods.",
    commands: String.raw`# 1. Check Service selector vs Pod labels & Endpoints
k get svc,ep,endpointslices -n <ns>
k describe svc <svc> -n <ns>
k get pods -n <ns> --show-labels

# 2. Verify containerPort == Service targetPort and Pod is Ready (1/1)
k get pods -n <ns> -o wide

# 3. Test DNS & HTTP connectivity from an ephemeral pod
k run nettest --image=busybox:1.28 --rm -it --restart=Never -- sh
# Inside pod:
nslookup <svc>.<ns>.svc.cluster.local
wget -qO- --timeout=3 http://<svc>.<ns>:80

# 4. Inspect CoreDNS pods, service & Corefile
k get pods,svc -n kube-system -l k8s-app=kube-dns
k logs -n kube-system -l k8s-app=kube-dns
k get cm coredns -n kube-system -o yaml`,
    deepDive: "A Service is a virtual IP (VIP) implemented by `kube-proxy` (iptables/IPVS) or Cilium eBPF. If `k get ep <svc>` is `<none>`, traffic has nowhere to go — 90% of the time either the Service `spec.selector` doesn't match the Pod labels, OR the Pod's `readinessProbe` is failing.",
    traps: "Remember that Services expose `port` (cluster-facing) and forward to `targetPort` (container-facing). Mixing them up causes immediate `Connection refused` even when Endpoints are populated!",
    docLabel: "Kubernetes Docs: Debugging Services",
    docUrl: "https://kubernetes.io/docs/tasks/debug/debug-application/debug-service/"
  },
  {
    id: "pb-cka-gateway-api",
    cert: "CKA",
    domain: "Services & Networking",
    title: "Gateway API (GatewayClass, Gateway, HTTPRoute) — 2025/2026 CKA",
    trigger: "Configuring modern L7 HTTP routing, migrating from Ingress, or canary traffic splitting.",
    commands: String.raw`# Inspect existing Gateway API resources & status conditions
k get gatewayclass,gateway,httproute -A
k describe httproute app-route -n web

# Production Gateway + HTTPRoute YAML (with canary weight split)
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: prod-gateway
  namespace: web
spec:
  gatewayClassName: nginx   # must match an existing GatewayClass
  listeners:
  - name: http
    protocol: HTTP
    port: 80
    hostname: "app.example.com"
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: app-route
  namespace: web
spec:
  parentRefs:
  - name: prod-gateway
  hostnames:
  - "app.example.com"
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
      weight: 20`,
    deepDive: "Gateway API replaces vendor-specific Ingress annotations with a role-oriented, portable API: Cluster Operators define `GatewayClass` & `Gateway` (ports, TLS, allowed namespaces), while App Developers attach `HTTPRoute` via `parentRefs`. Cross-namespace backend references require a `ReferenceGrant` in the target namespace.",
    traps: "Always check `k describe httproute` for `Accepted: True` and `ResolvedRefs: True`. Common mistakes: wrong `gatewayClassName`, mismatched `hostnames` between Gateway listener and HTTPRoute, or `listeners.allowedRoutes.namespaces.from` blocking routes from another namespace.",
    docLabel: "Kubernetes Gateway API Docs (Exam Allowed)",
    docUrl: "https://gateway-api.sigs.k8s.io/guides/"
  },
  {
    id: "pb-cka-helm-kustomize",
    cert: "CKA",
    domain: "Cluster Architecture",
    title: "Helm & Kustomize Workflows — 2025/2026 CKA",
    trigger: "Installing/upgrading cluster components via Helm charts or managing environment overlays with Kustomize.",
    commands: String.raw`# ===== HELM =====
helm repo add bitnami https://charts.bitnami.com/bitnami
helm repo update
helm search repo bitnami/nginx --versions

# Inspect default values before installing!
helm show values bitnami/nginx > default-values.yaml

# Install / Upgrade with overrides & rollback
helm upgrade --install web bitnami/nginx -n prod --create-namespace \
  --set replicaCount=3 -f custom-values.yaml
helm list -A
helm history web -n prod
helm rollback web 1 -n prod
helm template web bitnami/nginx -f custom-values.yaml > rendered.yaml

# ===== KUSTOMIZE (built into kubectl!) =====
# Example overlays/prod/kustomization.yaml:
# apiVersion: kustomize.config.k8s.io/v1beta1
# kind: Kustomization
# namespace: prod
# resources:
#   - ../../base
# images:
#   - name: nginx
#     newTag: "1.27"
# replicas:
#   - name: web
#     count: 4

kubectl kustomize overlays/prod    # preview rendered YAML
kubectl apply -k overlays/prod     # apply overlay`,
    deepDive: "Helm packages versioned charts and stores release state inside Kubernetes Secrets (`sh.helm.release.v1.*`). Kustomize avoids templating entirely — it takes valid base YAML and layers declarative transformers (`namespace`, `namePrefix`, `images`, `patches`) cleanly.",
    traps: "Helm releases are namespace-scoped! Running `helm list` without `-n <ns>` or `-A` only shows releases in the `default` namespace. For Kustomize, remember `-k` takes a DIRECTORY containing `kustomization.yaml`, not a single file.",
    docLabel: "Helm Official Docs (Exam Allowed)",
    docUrl: "https://helm.sh/docs/intro/using_helm/"
  },
  {
    id: "pb-cka-netpol",
    cert: "CKA",
    domain: "Services & Networking",
    title: "NetworkPolicy Patterns (Default-Deny, AND vs OR, DNS Egress)",
    trigger: "Restricting Pod ingress/egress traffic, isolating namespaces, or debugging blocked Pod communication.",
    commands: String.raw`# 1. Default Deny ALL Ingress + Egress in namespace 'prod'
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny-all
  namespace: prod
spec:
  podSelector: {}
  policyTypes: [Ingress, Egress]
---
# 2. Allow ONLY pods labeled app=web in namespace env=frontend (AND!) + DNS egress
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-api-and-dns
  namespace: prod
spec:
  podSelector:
    matchLabels:
      app: api
  policyTypes: [Ingress, Egress]
  ingress:
  - from:
    - namespaceSelector:        # NO hyphen before podSelector = AND!
        matchLabels:
          env: frontend
      podSelector:
        matchLabels:
          app: web
    ports:
    - protocol: TCP
      port: 8080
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
      port: 53`,
    deepDive: "NetworkPolicies are **additive** (union of all matching policies) and enforced by the CNI plugin (Calico/Cilium — Note: basic Flannel ignores NetworkPolicies!). By default, pods are non-isolated (all traffic allowed). The moment ANY policy selects a pod for Ingress or Egress, all unmatched traffic in that direction is dropped.",
    traps: "THE #1 EXAM TRAP: Putting a `-` before `podSelector:` under `from:` turns an **AND** into an **OR** (accidentally allowing EVERY pod in the matching namespace!). Also: always check `k get ns --show-labels` — Kubernetes auto-adds `kubernetes.io/metadata.name=<ns>` on every namespace.",
    docLabel: "Kubernetes Docs: Network Policies",
    docUrl: "https://kubernetes.io/docs/concepts/services-networking/network-policies/"
  },
  {
    id: "pb-cka-etcd",
    cert: "CKA",
    domain: "Cluster Architecture",
    title: "etcd Snapshot Backup & Disaster Recovery Restore",
    trigger: "Backing up cluster state before maintenance or restoring a cluster from an etcd snapshot.",
    commands: String.raw`# 1. Read exact TLS paths & data-dir from static pod manifest
grep -E 'listen-client-urls|trusted-ca-file|cert-file|key-file|data-dir' \
  /etc/kubernetes/manifests/etcd.yaml

# 2. Save & verify snapshot
ETCDCTL_API=3 etcdctl snapshot save /opt/etcd-backup.db \
  --endpoints=https://127.0.0.1:2379 \
  --cacert=/etc/kubernetes/pki/etcd/ca.crt \
  --cert=/etc/kubernetes/pki/etcd/server.crt \
  --key=/etc/kubernetes/pki/etcd/server.key

ETCDCTL_API=3 etcdutl snapshot status /opt/etcd-backup.db --write-out=table
# (or: ETCDCTL_API=3 etcdctl snapshot status /opt/etcd-backup.db -w table)

# 3. Restore snapshot to a NEW clean data-dir
ETCDCTL_API=3 etcdutl snapshot restore /opt/etcd-backup.db \
  --data-dir=/var/lib/etcd-restored
# (Note: older etcdctl uses 'etcdctl snapshot restore ... --data-dir=...')

# 4. Point /etc/kubernetes/manifests/etcd.yaml hostPath 'etcd-data' to /var/lib/etcd-restored
# Edit volumes -> name: etcd-data -> hostPath -> path: /var/lib/etcd-restored
# Wait ~30s for kubelet to restart etcd, then verify:
crictl ps | grep etcd
k get pods -A`,
    deepDive: "etcd is the Raft-backed key-value store holding 100% of Kubernetes cluster state under `/registry/`. Restoring to a fresh `--data-dir` (instead of overwriting `/var/lib/etcd`) avoids stale WAL/member corruption and triggers kubelet to restart the etcd static pod automatically once you edit `etcd.yaml`.",
    traps: "In newer etcd (v3.5+), `etcdutl` replaces `etcdctl` for `snapshot restore/status`, though `etcdctl snapshot save` still connects to the live endpoint. Always check `which etcdutl etcdctl` on the exam node! And remember: edit the `hostPath.path` under `volumes:` (not just `--data-dir` inside the container, because the container's internal mountPath is still `/var/lib/etcd`).",
    docLabel: "Kubernetes Docs: Operating etcd",
    docUrl: "https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/"
  },
  {
    id: "pb-cka-upgrade",
    cert: "CKA",
    domain: "Cluster Architecture",
    title: "kubeadm Cluster Upgrade (Control Plane & Worker Nodes)",
    trigger: "Upgrading a Kubernetes cluster by one minor version with minimal workload disruption.",
    commands: String.raw`# === STEP 1: Control Plane Node ===
k drain controlplane --ignore-daemonsets --delete-emptydir-data

# Update apt repo if moving minor version (e.g. /etc/apt/sources.list.d/kubernetes.list)
apt-get update
apt-cache madison kubeadm | head -n 5

# Upgrade kubeadm FIRST
apt-mark unhold kubeadm && apt-get install -y kubeadm='1.32.x-*' && apt-mark hold kubeadm
kubeadm version
kubeadm upgrade plan
kubeadm upgrade apply v1.32.x

# Upgrade kubelet & kubectl
apt-mark unhold kubelet kubectl && \
  apt-get install -y kubelet='1.32.x-*' kubectl='1.32.x-*' && \
  apt-mark hold kubelet kubectl
systemctl daemon-reload && systemctl restart kubelet
k uncordon controlplane

# === STEP 2: Each Worker Node ===
# On control plane:
k drain node01 --ignore-daemonsets --delete-emptydir-data
# SSH to node01:
apt-get update
apt-mark unhold kubeadm && apt-get install -y kubeadm='1.32.x-*' && apt-mark hold kubeadm
kubeadm upgrade node
apt-mark unhold kubelet kubectl && \
  apt-get install -y kubelet='1.32.x-*' kubectl='1.32.x-*' && \
  apt-mark hold kubelet kubectl
systemctl daemon-reload && systemctl restart kubelet
# Back on control plane:
k uncordon node01
k get nodes`,
    deepDive: "Kubernetes version skew policy mandates `kube-apiserver` must always be newer than or equal to `kubelet` (workers can trail by up to 3 minor versions, never ahead). Control plane upgrades run `kubeadm upgrade apply` on the first CP node and `kubeadm upgrade node` on secondary CPs and workers.",
    traps: "Forgetting to `uncordon` the node after upgrading (leaves it `SchedulingDisabled`!). Also forgetting to update the Kubernetes apt repository minor version URL (`/v1.31/` -> `/v1.32/`) when crossing minor versions.",
    docLabel: "Kubernetes Docs: Upgrading kubeadm clusters",
    docUrl: "https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/"
  },
  {
    id: "pb-cka-node-notready",
    cert: "CKA",
    domain: "Troubleshooting",
    title: "Node NotReady & Broken Control Plane Recovery",
    trigger: "Node status shows NotReady, or `kubectl` returns 'connection refused' to 6443.",
    commands: String.raw`# 1. Inspect node conditions from control plane
k describe node <node> | grep -A 10 Conditions

# 2. SSH to affected node & check kubelet + containerd
systemctl status kubelet containerd --no-pager
journalctl -u kubelet -n 60 --no-pager

# 3. Inspect kubelet config & kubeconfig cert/server paths
cat /var/lib/kubelet/config.yaml
cat /etc/kubernetes/kubelet.conf

# 4. Check host resources & swap
df -h && free -h && swapon --show

# 5. If control-plane API server is down, use crictl directly!
crictl ps -a
crictl logs --tail=50 <apiserver-container-id>
ls -la /etc/kubernetes/manifests/`,
    deepDive: "`kubelet` reports node heartbeats (`Lease` objects in `kube-node-lease`) every 10s. If kubelet dies, loses its client cert, cannot talk to `containerd`, or lacks a working CNI plugin, the node flips to `NotReady` after `node-monitor-grace-period` (40s).",
    traps: "Remember that after fixing `/etc/systemd/system/kubelet.service.d/10-kubeadm.conf` or `/var/lib/kubelet/config.yaml`, you MUST run `systemctl daemon-reload && systemctl restart kubelet` and enable it (`systemctl enable kubelet`) so it survives reboot.",
    docLabel: "Kubernetes Docs: Troubleshoot Clusters",
    docUrl: "https://kubernetes.io/docs/tasks/debug/debug-cluster/"
  },
  {
    id: "pb-cka-hpa-crd",
    cert: "CKA",
    domain: "Workloads & Scheduling",
    title: "HPA v2 Autoscaling, Metrics Server & CRDs/Operators",
    trigger: "Configuring pod autoscaling, fixing `<unknown>` HPA metrics, or inspecting Custom Resources.",
    commands: String.raw`# 1. Verify Metrics Server & API service health
k get apiservice v1beta1.metrics.k8s.io
k get pods -n kube-system -l k8s-app=metrics-server
k top nodes && k top pods -A

# 2. Create HPA v2 with stabilization behavior
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: api-hpa
  namespace: prod
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: api
  minReplicas: 2
  maxReplicas: 10
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 60
  behavior:
    scaleDown:
      stabilizationWindowSeconds: 300

# 3. Inspect CRDs, Custom Resources & Operator logs
k get crd
k api-resources --namespaced=true
k explain <custom-resource-kind>.spec`,
    deepDive: "HPA calculates `desiredReplicas = ceil[currentReplicas * (currentMetricValue / desiredMetricValue)]` using metrics scraped from `metrics-server` (which queries kubelet's Summary API). CRDs dynamically extend the Kubernetes API server with new REST endpoints watched by Operator controller loops.",
    traps: "If `k get hpa` shows `<unknown>/60%`, check TWO things: (1) does the Deployment's container specify `resources.requests.cpu`? (HPA computes percentage of REQUEST, not limit!) and (2) is `metrics-server` running cleanly?",
    docLabel: "Kubernetes Docs: HorizontalPodAutoscaler",
    docUrl: "https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/"
  },
  {
    id: "pb-cka-storage",
    cert: "CKA",
    domain: "Storage",
    title: "PV, PVC, StorageClass & Volume Expansion",
    trigger: "PVC stuck in Pending, setting a default StorageClass, or resizing a PersistentVolumeClaim.",
    commands: String.raw`# Inspect storage objects
k get sc,pv,pvc -A
k describe pvc <name> -n <ns>

# Make a StorageClass the cluster default (and remove annotation from old default!)
k annotate sc fast-ssd storageclass.kubernetes.io/is-default-class="true" --overwrite

# Static PV + PVC match checklist:
# 1. storageClassName MUST match exactly (even "" if static with no SC)
# 2. accessModes (ReadWriteOnce / ReadOnlyMany / ReadWriteMany) must be compatible
# 3. PV capacity >= PVC requested storage
# 4. volumeBindingMode: WaitForFirstConsumer stays Pending until a Pod mounts it!

# Expand a PVC (requires allowVolumeExpansion: true on StorageClass)
k patch pvc app-data -p '{"spec":{"resources":{"requests":{"storage":"5Gi"}}}}'`,
    deepDive: "Dynamic provisioning lets a `StorageClass` CSI provisioner auto-create a PV when a PVC is requested. `reclaimPolicy: Retain` preserves data (PV enters `Released` state after PVC deletion and requires clearing `spec.claimRef` before reuse), whereas `Delete` destroys the backing disk.",
    traps: "Having TWO StorageClasses annotated `is-default-class=true` causes Kubernetes to reject PVCs that omit `storageClassName`! Always unset the old default before setting a new one.",
    docLabel: "Kubernetes Docs: Persistent Volumes",
    docUrl: "https://kubernetes.io/docs/concepts/storage/persistent-volumes/"
  },
  {
    id: "pb-cka-scheduling",
    cert: "CKA",
    domain: "Workloads & Scheduling",
    title: "Taints, Tolerations, Node/Pod Affinity & Static Pods",
    trigger: "Forcing pods onto specific nodes, dedicating nodes to workloads, or creating control-plane/node static pods.",
    commands: String.raw`# Taint a node (Effects: NoSchedule | PreferNoSchedule | NoExecute)
k taint nodes worker1 dedicated=gpu:NoSchedule
# Remove a taint (append trailing minus '-')
k taint nodes worker1 dedicated=gpu:NoSchedule-

# Pod YAML: Toleration + NodeAffinity (attract + permit)
spec:
  tolerations:
  - key: "dedicated"
    operator: "Equal"
    value: "gpu"
    effect: "NoSchedule"
  affinity:
    nodeAffinity:
      requiredDuringSchedulingIgnoredDuringExecution:
        nodeSelectorTerms:
        - matchExpressions:
          - key: disktype
            operator: In
            values: ["ssd"]

# Static Pods: find where kubelet looks for static pod YAML
grep staticPodPath /var/lib/kubelet/config.yaml
# Drop valid Pod YAML into /etc/kubernetes/manifests/ -> kubelet creates <name>-<node>`,
    deepDive: "`NoSchedule` blocks new pods; `NoExecute` ALSO evicts existing running pods without a matching toleration (after `tolerationSeconds`). Static Pods bypass `kube-scheduler` entirely and are managed directly by the local node's `kubelet` (with a read-only mirror Pod created in the API server).",
    traps: "Tolerations alone do NOT pin a pod to a tainted node — the scheduler may still place it on an untainted node. Pair a toleration with `nodeSelector` or `nodeAffinity` to guarantee placement.",
    docLabel: "Kubernetes Docs: Taints and Tolerations",
    docUrl: "https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/"
  },

  // ==================== CKS PLAYBOOKS ====================
  {
    id: "pb-cks-rbac",
    cert: "CKS",
    domain: "Cluster Hardening",
    title: "RBAC Least-Privilege Auditing & ServiceAccount Hardening",
    trigger: "Auditing overly permissive roles, securing default ServiceAccounts, or verifying identity permissions.",
    commands: String.raw`# Test exact permissions as a ServiceAccount or User
k auth can-i get secrets -n prod --as=system:serviceaccount:prod:app-sa
k auth can-i --list -n prod --as=system:serviceaccount:prod:app-sa

# Hunt dangerous ClusterRoleBindings (cluster-admin, system:anonymous, system:unauthenticated)
k get clusterrolebindings -o custom-columns=NAME:.metadata.name,ROLE:.roleRef.name,SUBJECTS:.subjects

# Create minimal Role + RoleBinding scoped to specific resourceNames
k create role secret-reader -n prod --verb=get --resource=secrets --resource-name=db-pass
k create rolebinding read-db-pass -n prod --role=secret-reader --serviceaccount=prod:app-sa

# Disable automatic ServiceAccount token mounting (on SA or Pod spec)
k patch sa default -n prod -p '{"automountServiceAccountToken": false}'`,
    deepDive: "RBAC is strictly additive (there are no `Deny` rules). A `Role` bound by a `RoleBinding` grants permissions only inside one namespace; a `ClusterRole` bound by a `RoleBinding` ALSO restricts those permissions to that single namespace (useful for reusable templates!), while a `ClusterRoleBinding` grants cluster-wide access.",
    traps: "Granting `list` or `watch` on `secrets` lets a subject read ALL secrets in the namespace, bypassing `resourceNames`! And remember: `automountServiceAccountToken` set on a Pod overrides the ServiceAccount setting.",
    docLabel: "Kubernetes Docs: Using RBAC Authorization",
    docUrl: "https://kubernetes.io/docs/reference/access-authn-authz/rbac/"
  },
  {
    id: "pb-cks-psa-pss",
    cert: "CKS",
    domain: "Minimize Microservice Vulnerabilities",
    title: "Pod Security Standards (PSS/PSA) & Restricted securityContext",
    trigger: "Enforcing namespace-level Pod Security Admission or fixing Pods rejected under `restricted` policy.",
    commands: String.raw`# Enforce 'restricted' Pod Security Standard on namespace 'prod'
k label ns prod \
  pod-security.kubernetes.io/enforce=restricted \
  pod-security.kubernetes.io/enforce-version=latest \
  pod-security.kubernetes.io/warn=restricted \
  --overwrite

# Dry-run check existing pods against 'restricted' BEFORE enforcing!
k label --dry-run=server -o yaml ns prod pod-security.kubernetes.io/enforce=restricted

# Compliant 'restricted' Pod & Container securityContext template
spec:
  automountServiceAccountToken: false
  securityContext:
    runAsNonRoot: true
    runAsUser: 10001
    seccompProfile:
      type: RuntimeDefault
  containers:
  - name: app
    image: nginxinc/nginx-unprivileged:1.27
    securityContext:
      allowPrivilegeEscalation: false
      readOnlyRootFilesystem: true
      capabilities:
        drop: ["ALL"]`,
    deepDive: "Pod Security Admission (PSA) is built directly into `kube-apiserver` and replaces deprecated PodSecurityPolicy. The three profiles are `privileged` (unrestricted), `baseline` (blocks known privilege escalations like `hostNetwork`, `hostPID`, `privileged: true`), and `restricted` (enforces non-root, seccomp, drop ALL caps, no privilege escalation).",
    traps: "Standard `nginx:latest` listens on port 80 and writes to `/var/cache/nginx` and `/var/run` as root — under `readOnlyRootFilesystem: true` + `runAsNonRoot: true`, mount `emptyDir` volumes on `/var/cache/nginx`, `/var/run`, and `/tmp`, or use an unprivileged image on port 8080.",
    docLabel: "Kubernetes Docs: Pod Security Standards",
    docUrl: "https://kubernetes.io/docs/concepts/security/pod-security-standards/"
  },
  {
    id: "pb-cks-etcd-encrypt",
    cert: "CKS",
    domain: "Minimize Microservice Vulnerabilities",
    title: "Encrypting Secrets at Rest in etcd (EncryptionConfiguration)",
    trigger: "Enabling encryption at rest for Secrets in etcd and re-encrypting existing plaintext secrets.",
    commands: String.raw`# 1. Generate a 32-byte base64 key
head -c 32 /dev/urandom | base64

# 2. Create /etc/kubernetes/enc/enc.yaml (FIRST provider encrypts new writes!)
apiVersion: apiserver.config.k8s.io/v1
kind: EncryptionConfiguration
resources:
  - resources:
      - secrets
    providers:
      - aescbc:
          keys:
            - name: key1
              secret: <BASE64_32BYTE_KEY>
      - identity: {}   # fallback to decrypt legacy unencrypted secrets

# 3. Backup & edit /etc/kubernetes/manifests/kube-apiserver.yaml:
#    - Add flag: --encryption-provider-config=/etc/kubernetes/enc/enc.yaml
#    - Add volumeMount: name: enc, mountPath: /etc/kubernetes/enc, readOnly: true
#    - Add volume: name: enc, hostPath: { path: /etc/kubernetes/enc, type: DirectoryOrCreate }

# 4. Re-encrypt ALL existing Secrets so none remain plaintext in etcd!
k get secrets --all-namespaces -o json | k replace -f -

# 5. Verify ciphertext prefix 'k8s:enc:aescbc:v1:key1' in etcd
ETCDCTL_API=3 etcdctl get /registry/secrets/default/my-secret \
  --endpoints=https://127.0.0.1:2379 \
  --cacert=/etc/kubernetes/pki/etcd/ca.crt \
  --cert=/etc/kubernetes/pki/etcd/server.crt \
  --key=/etc/kubernetes/pki/etcd/server.key | hexdump -C`,
    deepDive: "`kube-apiserver` encrypts Secret objects right before writing them to etcd and decrypts them when serving GET requests. Keeping `identity: {}` as the LAST provider lets the API server still read older unencrypted Secrets until you rewrite them via `k replace -f -`.",
    traps: "Putting `identity: {}` FIRST means new Secrets are stored in plaintext! Also: forgetting the `volume` + `volumeMount` in `kube-apiserver.yaml` crashes the API server on startup because it runs inside a container and cannot see `/etc/kubernetes/enc` on the host without a mount.",
    docLabel: "Kubernetes Docs: Encrypting Confidential Data at Rest",
    docUrl: "https://kubernetes.io/docs/tasks/administer-cluster/encrypt-data/"
  },
  {
    id: "pb-cks-audit-logging",
    cert: "CKS",
    domain: "Monitoring, Logging & Runtime",
    title: "Kubernetes API Server Audit Logging",
    trigger: "Recording who accessed Secrets, deleted Pods, or modified ConfigMaps in a structured JSON audit log.",
    commands: String.raw`# 1. Create /etc/kubernetes/audit/policy.yaml (FIRST matching rule wins!)
apiVersion: audit.k8s.io/v1
kind: Policy
omitStages:
  - "RequestReceived"
rules:
  # Log Secret access at Metadata ONLY (never log secret bodies!)
  - level: Metadata
    resources:
    - group: ""
      resources: ["secrets", "configmaps"]
  # Log Pod & Deployment changes with full request/response in 'prod'
  - level: RequestResponse
    namespaces: ["prod"]
    resources:
    - group: ""
      resources: ["pods"]
  # Drop noisy read-only system endpoints
  - level: None
    users: ["system:kube-proxy"]
  # Catch-all baseline
  - level: Metadata

# 2. Backup & edit /etc/kubernetes/manifests/kube-apiserver.yaml:
#    Flags:
#      - --audit-policy-file=/etc/kubernetes/audit/policy.yaml
#      - --audit-log-path=/var/log/kubernetes/audit/audit.log
#      - --audit-log-maxage=30
#      - --audit-log-maxbackup=10
#      - --audit-log-maxsize=100
#    Volumes & volumeMounts (BOTH policy file AND log directory!):
#      - /etc/kubernetes/audit (readOnly: true)
#      - /var/log/kubernetes/audit (readOnly: false)`,
    deepDive: "Audit levels from quietest to loudest: `None` -> `Metadata` (who/what/when, no body) -> `Request` (metadata + request body) -> `RequestResponse` (metadata + request + response bodies). Rules are evaluated top-to-bottom; the first matching rule decides the level.",
    traps: "Forgetting to mount `/var/log/kubernetes/audit` as writable (`readOnly: false`) causes logs to vanish inside the container's ephemeral layer instead of landing on the host filesystem! Also never log Secrets at `Request` or `RequestResponse` unless explicitly told — it leaks plaintext credentials into logs.",
    docLabel: "Kubernetes Docs: Auditing",
    docUrl: "https://kubernetes.io/docs/tasks/debug/debug-cluster/audit/"
  },
  {
    id: "pb-cks-falco",
    cert: "CKS",
    domain: "Monitoring, Logging & Runtime",
    title: "Falco Runtime Security & Custom Local Rules",
    trigger: "Detecting container shells, sensitive file reads (/etc/shadow), crypto-miners, or customizing Falco alert output.",
    commands: String.raw`# Inspect Falco service & recent runtime alerts
systemctl status falco
journalctl -u falco -n 50 --no-pager
journalctl -u falco | grep -i "shadow\|shell\|bash"

# Validate rules BEFORE restarting Falco!
falco -V /etc/falco/falco_rules.local.yaml

# Example custom/override rule in /etc/falco/falco_rules.local.yaml
- rule: Read sensitive file in container
  desc: Detect any container process reading /etc/shadow
  condition: >
    open_read and container and fd.name = /etc/shadow
  output: >
    %evt.time,%user.uid,%proc.name,%k8s.pod.name,%k8s.ns.name,%container.id
  priority: CRITICAL
  tags: [filesystem, mitre_credential_access]

# Reload Falco after editing rules
systemctl restart falco`,
    deepDive: "Falco observes every Linux syscall on the node via an eBPF probe or kernel module, enriches events with containerd/Kubernetes metadata (`%k8s.pod.name`, `%k8s.ns.name`, `%container.image.repository`), and evaluates YAML rules in real time with minimal overhead.",
    traps: "Always place customizations in `/etc/falco/falco_rules.local.yaml` (not `/etc/falco/falco_rules.yaml`) so overrides load cleanly after defaults. Match the EXACT comma/field output format requested in CKS prompts — automated graders parse stdout/log lines strictly!",
    docLabel: "Falco Official Docs (Exam Allowed)",
    docUrl: "https://falco.org/docs/concepts/rules/"
  },
  {
    id: "pb-cks-apparmor-seccomp",
    cert: "CKS",
    domain: "System Hardening",
    title: "AppArmor & Seccomp Kernel Hardening",
    trigger: "Restricting container file writes/capabilities (AppArmor) or filtering Linux syscalls (Seccomp).",
    commands: String.raw`# ===== APPARMOR (on EVERY worker node where pod may run!) =====
aa-status
apparmor_parser -q /etc/apparmor.d/deny-write   # load profile into kernel

# Apply AppArmor in Pod/Container YAML (K8s 1.30+ GA field!)
spec:
  containers:
  - name: app
    image: busybox:1.36
    securityContext:
      appArmorProfile:
        type: Localhost
        localhostProfile: deny-write   # matches profile name inside file!
# (Legacy pre-1.30 annotation: container.apparmor.security.beta.kubernetes.io/<cname>: localhost/<profile>)

# ===== SECCOMP =====
# Custom seccomp JSON profiles live under /var/lib/kubelet/seccomp/
ls -la /var/lib/kubelet/seccomp/profiles/audit.json

# Apply RuntimeDefault or Localhost Seccomp profile
spec:
  securityContext:
    seccompProfile:
      type: Localhost
      localhostProfile: profiles/audit.json   # relative to /var/lib/kubelet/seccomp/
      # OR for built-in safe default: type: RuntimeDefault`,
    deepDive: "Seccomp (Secure Computing Mode) restricts which of the ~300+ Linux kernel syscalls a container can invoke (preventing kernel exploit paths like `ptrace`, `mount`, `keyctl`). AppArmor enforces path-based MAC rules (e.g., `deny /** w,` blocks all writes). Both dramatically cut container-escape risk.",
    traps: "For AppArmor, `localhostProfile` must match the **profile name declared inside the file** (e.g. `profile deny-write flags=...`), NOT necessarily the filename! For Seccomp `Localhost`, the path is relative to `/var/lib/kubelet/seccomp/` — do not prefix it with `/var/lib/kubelet/seccomp/`.",
    docLabel: "Kubernetes Docs: Seccomp & AppArmor",
    docUrl: "https://kubernetes.io/docs/tutorials/security/seccomp/"
  },
  {
    id: "pb-cks-supply-chain",
    cert: "CKS",
    domain: "Supply Chain Security",
    title: "Trivy Vulnerability Scanning, SBOMs (SPDX/CycloneDX) & Digest Pinning",
    trigger: "Finding CRITICAL CVEs in running pods, generating/analyzing SBOMs, or hardening Dockerfiles.",
    commands: String.raw`# 1. List every unique image running in a namespace
k get pods -n prod -o jsonpath='{range .items[*]}{.metadata.name}{"\t"}{.spec.containers[*].image}{"\n"}{end}'

# 2. Scan image for HIGH/CRITICAL CVEs only (fast, actionable)
trivy image --severity HIGH,CRITICAL --ignore-unfixed nginx:1.25

# 3. Generate SBOM in SPDX or CycloneDX JSON format (2025/2026 CKS!)
trivy image --format spdx-json -o /tmp/app-sbom.spdx.json alpine:3.20
trivy image --format cyclonedx -o /tmp/app-sbom.cdx.json alpine:3.20
# Scan an existing SBOM directly for CVEs:
trivy sbom /tmp/app-sbom.spdx.json

# 4. Static analysis on Kubernetes manifests & Dockerfiles
trivy config ./manifests/
kubesec scan pod.yaml

# 5. Pin image by immutable SHA256 digest (prevents tag mutation attacks)
# image: nginx@sha256:04ba374043ccd2fc5c593885c0eacddebabd5ca375f9323666f28dfd5a9710e3`,
    deepDive: "Container tags like `:1.25` or `:latest` are mutable pointers; an attacker with registry push access can silently replace the image behind a tag. Pinning `@sha256:...` guarantees cryptographic immutability, while SBOMs (SPDX/CycloneDX) provide a complete dependency inventory for instant CVE triage.",
    traps: "When scanning images on a cluster node, remember some pods have `initContainers` too (`{.spec.initContainers[*].image}`)! Check both `containers` and `initContainers` during CKS image-audit tasks.",
    docLabel: "Trivy Official Docs (Exam Allowed)",
    docUrl: "https://trivy.dev/latest/docs/target/sbom/"
  },
  {
    id: "pb-cks-imagepolicywebhook",
    cert: "CKS",
    domain: "Supply Chain Security",
    title: "ImagePolicyWebhook Admission Controller (Fail-Closed)",
    trigger: "Blocking unverified or vulnerable container images via an external admission webhook.",
    commands: String.raw`# 1. AdmissionConfiguration (/etc/kubernetes/epconfig/admission_config.json)
{
  "apiVersion": "apiserver.config.k8s.io/v1",
  "kind": "AdmissionConfiguration",
  "plugins": [
    {
      "name": "ImagePolicyWebhook",
      "configuration": {
        "imagePolicy": {
          "kubeConfigFile": "/etc/kubernetes/epconfig/kubeconfig",
          "allowTTL": 50,
          "denyTTL": 50,
          "retryBackoff": 500,
          "defaultAllow": false
        }
      }
    }
  ]
}

# 2. Backup & edit /etc/kubernetes/manifests/kube-apiserver.yaml:
#    - Append ImagePolicyWebhook to --enable-admission-plugins=NodeRestriction,ImagePolicyWebhook
#    - Add --admission-control-config-file=/etc/kubernetes/epconfig/admission_config.json
#    - Mount /etc/kubernetes/epconfig (volume + volumeMount, readOnly: true)

# 3. Verify webhook rejects bad image when backend denies or is unreachable
k run test --image=nginx:latest   # should be Denied!`,
    deepDive: "`ImagePolicyWebhook` intercepts every Pod creation/update before persistence to etcd and sends an `ImageReview` JSON payload over HTTPS to an external scanner backend. Setting `defaultAllow: false` enforces **implicit deny (fail-closed)** if the scanner service is down.",
    traps: "Check ALL FOUR pieces: (1) `defaultAllow: false` in `admission_config.json`, (2) correct HTTPS `server:` and cert paths in the webhook's `kubeconfig`, (3) BOTH flags in `kube-apiserver.yaml`, AND (4) hostPath `volume` + `volumeMount` so `kube-apiserver` can read those files!",
    docLabel: "Kubernetes Docs: ImagePolicyWebhook",
    docUrl: "https://kubernetes.io/docs/reference/access-authn-authz/admission-controllers/#imagepolicywebhook"
  },
  {
    id: "pb-cks-kubebench-cis",
    cert: "CKS",
    domain: "Cluster Setup",
    title: "CIS Benchmark Remediation (kube-bench) & Ingress TLS",
    trigger: "Auditing master/worker hardening against CIS Kubernetes Benchmark or terminating HTTPS on Ingress.",
    commands: String.raw`# 1. Run kube-bench against control plane or worker node
kube-bench run --targets master
kube-bench run --targets node
kube-bench run --targets etcd

# Common CIS remediations:
# kube-apiserver: --profiling=false, --anonymous-auth=false, --authorization-mode=Node,RBAC
# kube-controller-manager: --profiling=false, --use-service-account-credentials=true
# kube-scheduler: --profiling=false
# etcd: --client-cert-auth=true, --peer-client-cert-auth=true, --auto-tls=false
# kubelet (/var/lib/kubelet/config.yaml):
#   authentication.anonymous.enabled: false
#   authorization.mode: Webhook
#   readOnlyPort: 0
#   protectKernelDefaults: true

# 2. Verify Kubernetes binary integrity via SHA512
sha512sum /usr/bin/kubelet

# 3. Create TLS Secret & configure Ingress HTTPS termination
k create secret tls web-tls --cert=server.crt --key=server.key -n web
# Under Ingress spec:
#   tls:
#   - hosts: ["app.example.com"]
#     secretName: web-tls`,
    deepDive: "CIS Kubernetes Benchmark codifies battle-tested hardening baselines for every control-plane and node daemon. `kube-bench` inspects live process flags, config files, and file permissions (`chmod 600 /etc/kubernetes/manifests/*.yaml`) and outputs actionable remediation text for every `[FAIL]`.",
    traps: "After editing `/var/lib/kubelet/config.yaml` on a worker node, remember to run `systemctl restart kubelet`! Also avoid setting `--anonymous-auth=false` if liveness probes on `kube-apiserver` hit `/livez` without auth? Actually kubelet probes work fine on modern kubeadm, or check `kube-apiserver.yaml` probes if apiserver restarts.",
    docLabel: "Aqua Security: kube-bench Docs",
    docUrl: "https://aquasecurity.github.io/kube-bench/"
  },
  {
    id: "pb-cks-cilium-istio-sandbox",
    cert: "CKS",
    domain: "Minimize Microservice Vulnerabilities",
    title: "Cilium Pod-to-Pod Encryption, Istio STRICT mTLS & gVisor RuntimeClass",
    trigger: "Enforcing encrypted Pod-to-Pod traffic across nodes or isolating untrusted workloads in a sandboxed runtime.",
    commands: String.raw`# ===== 1. CILIUM TRANSPARENT ENCRYPTION (2025/2026 CKS!) =====
cilium status
cilium encrypt status
# Check Cilium ConfigMap for wireguard/ipsec encryption setting:
k get cm cilium-config -n kube-system -o yaml | grep -i encrypt

# ===== 2. ISTIO STRICT mTLS (PeerAuthentication) =====
k label ns payments istio-injection=enabled --overwrite
cat <<'EOF' | k apply -f -
apiVersion: security.istio.io/v1beta1
kind: PeerAuthentication
metadata:
  name: default
  namespace: payments
spec:
  mtls:
    mode: STRICT
EOF

# ===== 3. RUNTIMECLASS SANDBOXING (gVisor runsc / Kata) =====
cat <<'EOF' | k apply -f -
apiVersion: node.k8s.io/v1
kind: RuntimeClass
metadata:
  name: gvisor
handler: runsc
EOF
# Reference in Pod spec:
# spec:
#   runtimeClassName: gvisor`,
    deepDive: "By default, pod-to-pod traffic crosses nodes in **plaintext**! Cilium encrypts node-to-node packets transparently at L3/L4 using WireGuard/IPsec via eBPF (no sidecars needed). Istio provides L7 identity-based mutual TLS via Envoy sidecars (`PeerAuthentication: STRICT` drops plaintext). `RuntimeClass` routes container creation to a hardened CRI handler like `runsc` (gVisor) configured in `/etc/containerd/config.toml`.",
    traps: "For Istio `PeerAuthentication`, applying it to a namespace WITHOUT `istio-injection=enabled` (and restarting existing pods so sidecars inject!) won't protect existing pods. For `RuntimeClass`, the `handler:` field must exactly match the handler name registered in `containerd` config.",
    docLabel: "Kubernetes Docs: RuntimeClass",
    docUrl: "https://kubernetes.io/docs/concepts/containers/runtime-class/"
  },
  {
    id: "pb-cks-metadata-immutability",
    cert: "CKS",
    domain: "Cluster Setup",
    title: "Blocking Cloud Metadata API (169.254.169.254) & Container Forensics",
    trigger: "Preventing SSRF credential theft from node metadata endpoints or investigating a compromised container.",
    commands: String.raw`# 1. NetworkPolicy blocking cloud metadata IP (169.254.169.254/32) while allowing internet
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: deny-metadata-egress
  namespace: prod
spec:
  podSelector: {}
  policyTypes: [Egress]
  egress:
  - to:
    - ipBlock:
        cidr: 0.0.0.0/0
        except:
        - 169.254.169.254/32

# 2. Live host forensics for a suspicious pod/container
k get pod <suspect> -o wide                     # locate worker node
# On worker node:
crictl ps | grep <suspect>
crictl inspect <cid> | grep -E '"pid"|image'
cat /proc/<pid>/cmdline | tr '\0' ' '; echo
ls -la /proc/<pid>/fd
strace -f -p <pid> -e trace=openat,execve,connect 2>&1 | head -n 30

# 3. Isolate without destroying forensic state? Apply a deny-all NetworkPolicy to its label!`,
    deepDive: "Cloud providers expose node IAM tokens at `http://169.254.169.254/latest/meta-data/`. If a web pod has an SSRF vulnerability, attackers query that link-local IP to steal node cloud credentials. During incident response, scaling to 0 or deleting a pod destroys volatile state — isolate with a deny-all NetworkPolicy first if forensics are required.",
    traps: "Remember to still allow CoreDNS (port 53) or cluster pod CIDR if your egress policy restricts all traffic; `0.0.0.0/0 except 169.254.169.254/32` keeps DNS and other traffic working while blocking only the metadata endpoint.",
    docLabel: "Kubernetes Docs: Securing a Cluster",
    docUrl: "https://kubernetes.io/docs/tasks/administer-cluster/securing-a-cluster/"
  }
];
