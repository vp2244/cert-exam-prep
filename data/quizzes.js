window.EXAM_DATA = window.EXAM_DATA || {};

window.EXAM_DATA.quizBank = [
  // ==================== ORIGINAL q1-q24 (PRESERVED IDs + ENRICHED) ====================
  {
    id: "q1",
    cert: "LFCS",
    topic: "Linux Storage",
    prompt: "Which command checks inode usage for /var?",
    options: ["df -h /var", "df -i /var", "du -sh /var", "lsblk /var"],
    answer: 1,
    explain: "`df -i` reports inode usage. Inode exhaustion causes 'No space left on device' errors even when `df -h` shows plenty of free block space."
  },
  {
    id: "q2",
    cert: "LFCS",
    topic: "Linux systemd",
    prompt: "Fastest first check for a failed systemd service?",
    options: ["reboot", "journalctl -xe", "systemctl status <unit>", "rm -rf /var/log/*"],
    answer: 2,
    explain: "`systemctl status <unit>` immediately reveals unit state, PID, exit code, and recent log lines in one shot."
  },
  {
    id: "q3",
    cert: "CKA",
    topic: "Services & Networking",
    prompt: "A Service has no endpoints (`<none>`). What is the most likely first thing to inspect?",
    options: ["kube-apiserver logs", "Service selector vs Pod labels and readiness status", "etcd restore", "node reboot"],
    answer: 1,
    explain: "Endpoints/EndpointSlices only populate for Pods whose labels match the Service `spec.selector` AND whose `readinessProbe` is passing."
  },
  {
    id: "q4",
    cert: "CKA",
    topic: "Workloads & Scheduling",
    prompt: "A Pod stuck in `Pending` is most often diagnosed first with:",
    options: ["kubectl describe pod <name>", "kubectl delete pod <name>", "journalctl -u kubelet on control-plane", "docker ps"],
    answer: 0,
    explain: "`kubectl describe pod` displays the exact `FailedScheduling` event (insufficient CPU/RAM, untolerated taints, affinity mismatch, or unbound PVC)."
  },
  {
    id: "q5",
    cert: "CKA",
    topic: "Workloads & Scheduling",
    prompt: "Which Kubernetes workload controller natively manages rolling updates and revision rollbacks?",
    options: ["ReplicaSet", "DaemonSet", "Deployment", "Job"],
    answer: 2,
    explain: "Deployments declaratively manage ReplicaSets and provide `kubectl rollout status/history/undo` controls."
  },
  {
    id: "q6",
    cert: "CKS",
    topic: "RBAC & Hardening",
    prompt: "Which command tests whether a user or ServiceAccount is authorized to perform a Kubernetes API action?",
    options: ["kubectl who-can", "kubectl auth can-i", "kubectl get roles --test", "kubectl describe sa --verify"],
    answer: 1,
    explain: "`kubectl auth can-i <verb> <resource> --as=system:serviceaccount:<ns>:<sa>` evaluates real RBAC rules directly via SubjectAccessReview."
  },
  {
    id: "q7",
    cert: "LFCS",
    topic: "Linux Storage",
    prompt: "Why pass `-x` (`--one-file-system`) to `du` when investigating a full `/var` partition?",
    options: ["Exclude hidden dotfiles", "Use exact 512-byte block sizes", "Stay on the same filesystem without crossing mount points", "Enable extended attributes"],
    answer: 2,
    explain: "`-x` prevents `du` from descending into separate mounted filesystems (like `/var/lib/kubelet` or NFS mounts) so you isolate what actually consumes `/var`."
  },
  {
    id: "q8",
    cert: "CKA",
    topic: "Troubleshooting",
    prompt: "A Pod is in `CrashLoopBackOff`. Which command shows stderr from the container instance that just crashed?",
    options: ["kubectl logs <pod> --previous", "kubectl drain node", "kubectl cordon node", "kubeadm upgrade"],
    answer: 0,
    explain: "`--previous` (`-p`) retrieves logs from the previous terminated container instance, where the fatal crash error is usually recorded."
  },
  {
    id: "q9",
    cert: "CKA",
    topic: "Services & Networking",
    prompt: "A Kubernetes `NetworkPolicy` applies traffic controls primarily at which scope?",
    options: ["Cluster-wide CoreDNS forwarding", "Selected Pods inside the policy's namespace", "Host SSH access on nodes only", "Control plane static pods only"],
    answer: 1,
    explain: "NetworkPolicies are namespace-scoped and apply Ingress/Egress rules to Pods matched by `spec.podSelector` (enforced by a compliant CNI such as Calico or Cilium)."
  },
  {
    id: "q10",
    cert: "LFCS",
    topic: "Linux Storage",
    prompt: "Best quick verification command pair after cleaning up a full `/var` disk?",
    options: ["du -sh / && reboot", "df -h /var && systemctl --failed", "lsblk && ip route", "chmod && chown"],
    answer: 1,
    explain: "`df -h /var` confirms blocks were actually reclaimed (not held by open descriptors), and `systemctl --failed` shows if any crashed daemons still need restarting."
  },
  {
    id: "q11",
    cert: "CKA",
    topic: "Storage",
    prompt: "A PersistentVolumeClaim stays `Pending`. What should you inspect first?",
    options: ["ServiceAccount token", "StorageClass match, PV availability, and volumeBindingMode", "Deployment rollout strategy", "CoreDNS ConfigMap"],
    answer: 1,
    explain: "Check `kubectl describe pvc` — common causes are mismatched `storageClassName`/`accessModes`, insufficient PV capacity, or `WaitForFirstConsumer` waiting for a Pod."
  },
  {
    id: "q12",
    cert: "CKS",
    topic: "RBAC & Hardening",
    prompt: "Least-privilege authorization for API identities in Kubernetes is primarily enforced by:",
    options: ["DaemonSets", "RBAC Roles, ClusterRoles, and Bindings", "HorizontalPodAutoscaler", "CoreDNS"],
    answer: 1,
    explain: "RBAC is strictly additive — bind only the exact verbs, API groups, resources, and `resourceNames` each identity requires."
  },
  {
    id: "q13",
    cert: "CKA",
    topic: "Workloads & Scheduling",
    prompt: "A Pod stays `Pending` with `0/3 nodes are available: 3 Insufficient cpu`. Best response?",
    options: ["Right-size the container CPU requests or add node capacity", "Delete the namespace", "Restart kubelet on control plane", "Cordon every node"],
    answer: 0,
    explain: "`kube-scheduler` matches Pod `resources.requests` (not limits or live usage) against node allocatable capacity."
  },
  {
    id: "q14",
    cert: "CKA",
    topic: "Workloads & Scheduling",
    prompt: "A node taint `env=prod:NoSchedule` prevents new Pods from scheduling there unless the Pod defines:",
    options: ["A matching toleration", "A higher PriorityClass", "A readinessProbe", "A ServiceAccount token"],
    answer: 0,
    explain: "A matching toleration permits scheduling onto the tainted node, though it does not guarantee placement there without nodeSelector/nodeAffinity."
  },
  {
    id: "q15",
    cert: "CKA",
    topic: "Storage",
    prompt: "Which PersistentVolume `reclaimPolicy` preserves underlying data after its bound PVC is deleted?",
    options: ["Delete", "Retain", "Recycle", "Expire"],
    answer: 1,
    explain: "`Retain` keeps the backing volume and transitions the PV to `Released` status for manual data recovery or reclamation."
  },
  {
    id: "q16",
    cert: "CKA",
    topic: "Services & Networking",
    prompt: "A Pod can curl a Service by ClusterIP, but fails to resolve the Service's DNS name. First thing to check?",
    options: ["CoreDNS pods, kube-dns Service, and /etc/resolv.conf", "Node disk usage", "kubelet client certificate expiry", "etcd snapshot size"],
    answer: 0,
    explain: "Working IP connectivity with broken hostname resolution isolates the fault to CoreDNS pods, the `kube-dns` Service/endpoints, or an Egress NetworkPolicy blocking UDP/TCP 53."
  },
  {
    id: "q17",
    cert: "CKA",
    topic: "Services & Networking",
    prompt: "An Ingress resource is applied cleanly but routes no traffic and has no ADDRESS. What is most likely missing?",
    options: ["A running Ingress Controller matching its ingressClassName", "A NetworkPolicy", "A StorageClass", "A PodDisruptionBudget"],
    answer: 0,
    explain: "Ingress resources are purely declarative rules — an Ingress Controller (e.g., ingress-nginx) matching `spec.ingressClassName` must run to implement routing."
  },
  {
    id: "q18",
    cert: "CKA",
    topic: "Cluster Architecture",
    prompt: "Which command saves a consistent backup snapshot of etcd?",
    options: ["kubectl backup etcd", "ETCDCTL_API=3 etcdctl snapshot save <file> (with TLS flags)", "kubeadm backup etcd", "crictl snapshot etcd"],
    answer: 1,
    explain: "`etcdctl snapshot save` connects over TLS (`--endpoints`, `--cacert`, `--cert`, `--key`) to write an atomic etcd snapshot."
  },
  {
    id: "q19",
    cert: "CKA",
    topic: "Cluster Architecture",
    prompt: "What is the mandatory node order during a `kubeadm` Kubernetes cluster upgrade?",
    options: ["Worker nodes first, then control plane", "Control plane first, then worker nodes", "All nodes simultaneously", "Upgrade kubelet first, skip kubeadm"],
    answer: 1,
    explain: "Kubernetes version skew forbids kubelet from being newer than kube-apiserver. Always upgrade the control plane first, then workers one by one."
  },
  {
    id: "q20",
    cert: "CKA",
    topic: "Cluster Architecture",
    prompt: "Which command reports expiration dates for all control-plane certificates managed by `kubeadm`?",
    options: ["kubeadm certs check-expiration", "kubectl get certs -A", "openssl x509 -in /etc/kubernetes", "crictl certs"],
    answer: 0,
    explain: "`kubeadm certs check-expiration` prints a clean table of remaining lifetime for apiserver, etcd, front-proxy, and CA certificates."
  },
  {
    id: "q21",
    cert: "CKS",
    topic: "Pod Security & Isolation",
    prompt: "Which Pod Security Standard profile enforces the strongest workload hardening?",
    options: ["Privileged", "Baseline", "Restricted", "Default"],
    answer: 2,
    explain: "`Restricted` enforces non-root execution, `allowPrivilegeEscalation: false`, dropping ALL capabilities, and a `RuntimeDefault`/`Localhost` seccomp profile."
  },
  {
    id: "q22",
    cert: "CKS",
    topic: "Supply Chain Security",
    prompt: "Which practice best reduces container image supply-chain risk?",
    options: ["Always pull the `:latest` tag", "Use minimal images pinned by SHA256 digest, scan with Trivy, and verify signatures", "Run containers as UID 0 so packages install smoothly", "Disable imagePullPolicy"],
    answer: 1,
    explain: "Mutable tags like `:latest` can be silently swapped. Minimal/distroless images pinned by `@sha256:...` digest plus CVE scanning and Cosign verification lock down the supply chain."
  },
  {
    id: "q23",
    cert: "CKA",
    topic: "Workloads & Scheduling",
    prompt: "What is the core behavioral difference between a `readinessProbe` and a `livenessProbe`?",
    options: [
      "Readiness restarts containers; liveness removes endpoints",
      "Readiness gates Service traffic eligibility; liveness restarts unhealthy containers",
      "They perform identical actions",
      "Liveness only applies to Jobs"
    ],
    answer: 1,
    explain: "Failing a `readinessProbe` removes the Pod IP from Service Endpoints without killing it; failing a `livenessProbe` instructs kubelet to restart the container."
  },
  {
    id: "q24",
    cert: "LFCS",
    topic: "Linux Networking",
    prompt: "Which command displays all listening TCP sockets along with numeric ports and owning PIDs/processes?",
    options: ["ss -tlnp", "chmod -R 755", "tar -xvf", "find / -perm 777"],
    answer: 0,
    explain: "`ss -tlnp` (`-t` TCP, `-l` listening, `-n` numeric, `-p` process) is the fast modern replacement for `netstat`."
  },

  // ==================== NEW LFCS QUESTIONS (q25-q44) ====================
  {
    id: "q25",
    cert: "LFCS",
    topic: "Linux Storage",
    prompt: "Which single command extends an LVM Logical Volume by 2 GiB AND automatically grows its mounted XFS or ext4 filesystem online?",
    options: ["lvextend -L +2G /dev/vg0/lv0", "lvextend -r -L +2G /dev/vg0/lv0", "vgextend -r +2G vg0", "mkfs.xfs -r /dev/vg0/lv0"],
    answer: 1,
    explain: "The `-r` (`--resizefs`) flag tells `lvextend` to invoke `xfs_growfs` or `resize2fs` automatically right after growing the block device."
  },
  {
    id: "q26",
    cert: "LFCS",
    topic: "Linux Storage",
    prompt: "Which statement about shrinking Linux filesystems is TRUE?",
    options: ["XFS can be shrunk online with xfs_shrink", "XFS cannot be shrunk; ext4 can only be shrunk offline after unmounting and running e2fsck -f", "Both XFS and ext4 can be shrunk while mounted", "LVM prevents resizing ext4 entirely"],
    answer: 1,
    explain: "XFS supports online expansion ONLY — shrinking an XFS volume requires backup, recreate smaller, and restore. ext4 can shrink offline."
  },
  {
    id: "q27",
    cert: "LFCS",
    topic: "Linux Storage",
    prompt: "After editing `/etc/fstab`, which command safely tests mounting all entries before rebooting so you don't break system startup?",
    options: ["reboot --test", "findmnt --verify && mount -a", "fsck -y /", "blkid --reload"],
    answer: 1,
    explain: "`findmnt --verify` checks `/etc/fstab` syntax/UUID validity and `mount -a` attempts to mount every entry immediately while you still have a live shell."
  },
  {
    id: "q28",
    cert: "LFCS",
    topic: "Linux Storage",
    prompt: "`df -h /var` shows 100% full, yet `du -xhd1 /var` only accounts for 30% of the disk. What is the classic cause and command to spot it?",
    options: ["Corrupt MBR; run fdisk -l", "Deleted large files still held open by running processes; run `lsof +L1`", "Too many symlinks; run ln -s", "Swap is full; run free -h"],
    answer: 1,
    explain: "Unlinked files with open file descriptors (`link count = 0`) don't appear in `du` directory traversals, but their blocks remain allocated until the process closes the descriptor (`lsof +L1`)."
  },
  {
    id: "q29",
    cert: "LFCS",
    topic: "Linux Storage",
    prompt: "Which mount option should you add to an NFS entry in `/etc/fstab` so the OS waits for networking before attempting to mount at boot?",
    options: ["noexec", "_netdev", "sync", "ro"],
    answer: 1,
    explain: "`_netdev` tells systemd/mount that the filesystem resides on a device requiring network access, preventing boot hangs."
  },
  {
    id: "q30",
    cert: "LFCS",
    topic: "Linux Users & Permissions",
    prompt: "What happens if you run `usermod -G docker alice` instead of `usermod -aG docker alice`?",
    options: ["Nothing different; -a is optional", "Alice is REMOVED from all her existing supplementary groups except `docker`", "Alice's primary group becomes `docker`", "The command fails with a syntax error"],
    answer: 1,
    explain: "Without `-a` (`--append`), `usermod -G` replaces the user's entire supplementary group list — a classic trap that can accidentally strip sudo/wheel access!"
  },
  {
    id: "q31",
    cert: "LFCS",
    topic: "Linux Users & Permissions",
    prompt: "What does setting `chmod 2770 /srv/team` (the SGID bit `2`) do on a shared directory?",
    options: ["Allows any user to execute files as root", "Forces newly created files inside `/srv/team` to inherit the directory's group owner", "Prevents anyone from deleting files they don't own", "Makes the directory read-only"],
    answer: 1,
    explain: "SGID (`2xxx`) on a directory sets group inheritance for new files/subdirs. Sticky bit (`1xxx`) prevents deleting others' files; SUID (`4xxx`) runs binaries as the file owner."
  },
  {
    id: "q32",
    cert: "LFCS",
    topic: "Linux Users & Permissions",
    prompt: "How do you grant user `bob` read+execute access on `/srv/ops` AND ensure all future files created inside also inherit that ACL?",
    options: [
      "chmod u+rx /srv/ops",
      "setfacl -m u:bob:rx /srv/ops && setfacl -d -m u:bob:rx /srv/ops",
      "chown bob /srv/ops",
      "usermod -aG bob /srv/ops"
    ],
    answer: 1,
    explain: "`setfacl -m` modifies the access ACL on the directory itself, while `-d` (`--default`) sets the default ACL inherited by newly created children."
  },
  {
    id: "q33",
    cert: "LFCS",
    topic: "Linux Users & Permissions",
    prompt: "Why should you always use `visudo -f /etc/sudoers.d/<file>` rather than editing `/etc/sudoers` directly with `vim`?",
    options: ["visudo automatically encrypts the file", "visudo validates syntax before saving so a typo cannot break sudo access", "vim cannot open files in /etc", "visudo automatically adds NOPASSWD"],
    answer: 1,
    explain: "A single syntax error in sudoers completely breaks `sudo` for everyone on the system. `visudo` parses and validates the file before installing it."
  },
  {
    id: "q34",
    cert: "LFCS",
    topic: "Linux systemd",
    prompt: "What is the safest, update-proof way to override `Restart=always` for a package-managed systemd unit like `nginx.service`?",
    options: [
      "Edit /usr/lib/systemd/system/nginx.service directly",
      "Run `systemctl edit nginx.service` to create a drop-in override in /etc/systemd/system/nginx.service.d/override.conf",
      "Add a cron job to restart nginx every minute",
      "Modify /etc/inittab"
    ],
    answer: 1,
    explain: "Vendor units in `/usr/lib/systemd/system/` get overwritten during package updates. Drop-in overrides under `/etc/systemd/system/<unit>.d/` persist safely across upgrades."
  },
  {
    id: "q35",
    cert: "LFCS",
    topic: "Linux Operations",
    prompt: "How do you enable `net.ipv4.ip_forward = 1` so it applies immediately AND survives a reboot?",
    options: [
      "Run `sysctl -w net.ipv4.ip_forward=1` only",
      "Write `net.ipv4.ip_forward = 1` to `/etc/sysctl.d/99-forward.conf` and run `sysctl --system`",
      "Run `echo 1 > /proc/sys/net/ipv4/ip_forward` only",
      "Edit `/etc/hosts`"
    ],
    answer: 1,
    explain: "`sysctl -w` and writing to `/proc/sys/` are ephemeral. Persisting to `/etc/sysctl.d/*.conf` and loading with `sysctl --system` applies both now and across reboots."
  },
  {
    id: "q36",
    cert: "LFCS",
    topic: "Linux Operations",
    prompt: "You moved (`mv`) an HTML file from `/root/` into `/var/www/html/`, and Apache returns `403 Forbidden` despite `644` permissions on an SELinux-enforcing host. Why, and how do you fix it?",
    options: [
      "SELinux requires `chmod 777` on all web files",
      "`mv` preserved the source `admin_home_t` SELinux context; run `restorecon -Rv /var/www/html`",
      "Apache cannot read files created by root",
      "Run `systemctl disable firewalld`"
    ],
    answer: 1,
    explain: "`mv` retains the file's original SELinux label (`admin_home_t`), which `httpd_t` is blocked from reading. `restorecon` resets files to the default policy label for `/var/www/html` (`httpd_sys_content_t`)."
  },
  {
    id: "q37",
    cert: "LFCS",
    topic: "Linux Networking",
    prompt: "Why might `getent hosts api.internal` resolve an IP while `dig api.internal` returns NXDOMAIN?",
    options: [
      "`dig` only queries IPv6",
      "`getent` honors `/etc/nsswitch.conf` (checking `/etc/hosts` first), whereas `dig` queries DNS servers directly",
      "`dig` caches old failures forever",
      "`getent` ignores `/etc/hosts`"
    ],
    answer: 1,
    explain: "`dig` and `nslookup` bypass `/etc/hosts` and talk straight to DNS servers in `/etc/resolv.conf`. `getent hosts` uses the OS libc resolver configured in `/etc/nsswitch.conf`."
  },
  {
    id: "q38",
    cert: "LFCS",
    topic: "Linux Networking",
    prompt: "You ran `firewall-cmd --permanent --add-port=8080/tcp`, yet external traffic to port 8080 is still blocked. Why?",
    options: [
      "firewalld doesn't support TCP 8080",
      "`--permanent` writes to disk config only; you must run `firewall-cmd --reload` to activate it in runtime",
      "You must reboot the host to apply firewalld rules",
      "Port 8080 requires UDP instead of TCP"
    ],
    answer: 1,
    explain: "In `firewalld`, `--permanent` updates persistent XML rules without touching the live nftables ruleset until `firewall-cmd --reload` is executed."
  },
  {
    id: "q39",
    cert: "LFCS",
    topic: "Linux Networking",
    prompt: "Before reloading `sshd` after hardening `/etc/ssh/sshd_config`, which command prevents accidentally locking yourself out with a syntax error?",
    options: ["ssh-keygen -t", "sshd -t", "systemctl mask sshd", "ip link check"],
    answer: 1,
    explain: "`sshd -t` parses and tests the SSH daemon configuration and exits non-zero with exact line numbers if any directive is invalid."
  },
  {
    id: "q40",
    cert: "LFCS",
    topic: "Linux Operations",
    prompt: "What is the difference between `kill -15 <pid>` (SIGTERM) and `kill -9 <pid>` (SIGKILL)?",
    options: [
      "SIGTERM cannot stop processes; SIGKILL only reloads configs",
      "SIGTERM asks the process to shut down gracefully (can be caught/handled); SIGKILL is enforced immediately by the kernel and cannot be caught",
      "SIGKILL flushes disk buffers first; SIGTERM kills child processes only",
      "They are identical"
    ],
    answer: 1,
    explain: "Always try SIGTERM (default signal 15) first so databases/apps can flush writes and close sockets cleanly; reserve SIGKILL (9) for hung processes."
  },
  {
    id: "q41",
    cert: "LFCS",
    topic: "Linux Networking",
    prompt: "Which command verifies active NTP time synchronization sources and clock offset on a modern Linux system using Chrony?",
    options: ["chronyc sources -v", "ntpdate --status", "date --sync", "hwclock --sources"],
    answer: 0,
    explain: "`chronyc sources -v` (and `chronyc tracking`) shows upstream NTP peers, stratum, reachability, and exact offset."
  },
  {
    id: "q42",
    cert: "LFCS",
    topic: "Linux Essential Commands",
    prompt: "Which `openssl` command prints the subject, issuer, and validity dates of an X.509 certificate file `server.crt`?",
    options: [
      "openssl verify -dates server.crt",
      "openssl x509 -in server.crt -noout -subject -issuer -dates",
      "openssl req -text server.crt",
      "openssl rsa -in server.crt -dates"
    ],
    answer: 1,
    explain: "`openssl x509 -in <file> -noout -subject -issuer -dates` inspects X.509 certificates without printing the base64 PEM body."
  },
  {
    id: "q43",
    cert: "LFCS",
    topic: "Linux Storage",
    prompt: "What are the required steps and permissions to activate a new swap file `/swapfile`?",
    options: [
      "mkfs.swap /swapfile && mount /swapfile",
      "chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile",
      "chmod 777 /swapfile && swapon /swapfile",
      "lvcreate --swap /swapfile"
    ],
    answer: 1,
    explain: "Swap files must be root-only (`chmod 600`), formatted with `mkswap`, activated with `swapon`, and persisted in `/etc/fstab` as `/swapfile none swap sw 0 0`."
  },
  {
    id: "q44",
    cert: "LFCS",
    topic: "Linux Essential Commands",
    prompt: "In `rsync -avz /srv/data/ /backup/data/`, what does the trailing slash on `/srv/data/` do?",
    options: [
      "Deletes the source directory after copying",
      "Copies the CONTENTS of `/srv/data` directly into `/backup/data/` instead of creating `/backup/data/data/`",
      "Disables recursive copying",
      "Follows symlinks outside the filesystem"
    ],
    answer: 1,
    explain: "In `rsync`, a trailing `/` on the source means 'copy contents of this directory'; omitting it copies the directory itself as a subdirectory inside the destination."
  },

  // ==================== NEW CKA QUESTIONS (q45-q58) ====================
  {
    id: "q45",
    cert: "CKA",
    topic: "Services & Networking",
    prompt: "In Kubernetes Gateway API (2025/2026 CKA), which resource defines L7 HTTP path/header routing rules and weighted backend splits?",
    options: ["GatewayClass", "Gateway", "HTTPRoute", "EndpointSlice"],
    answer: 2,
    explain: "`GatewayClass` defines the controller type, `Gateway` configures listeners/ports/TLS, and `HTTPRoute` attaches via `parentRefs` to define L7 routing rules and `backendRefs` weights."
  },
  {
    id: "q46",
    cert: "CKA",
    topic: "Services & Networking",
    prompt: "In Gateway API, what is required for an `HTTPRoute` in namespace `web` to forward traffic to a backend Service in a DIFFERENT namespace `api`?",
    options: [
      "A `ReferenceGrant` in the target namespace (`api`) permitting the cross-namespace reference",
      "A ClusterRoleBinding for `system:anonymous`",
      "Turning off NetworkPolicies",
      "Setting `externalTrafficPolicy: Local`"
    ],
    answer: 0,
    explain: "Gateway API prevents unauthorized cross-namespace routing by requiring an explicit `ReferenceGrant` in the target namespace."
  },
  {
    id: "q47",
    cert: "CKA",
    topic: "Cluster Architecture",
    prompt: "How do you preview the final Kubernetes manifests rendered by a Kustomize overlay at `./overlays/prod` WITHOUT applying them to the cluster?",
    options: ["kubectl apply -k ./overlays/prod --preview", "kubectl kustomize ./overlays/prod", "helm template ./overlays/prod", "kubectl diff -f ./overlays/prod"],
    answer: 1,
    explain: "`kubectl kustomize <dir>` builds and prints the merged YAML to stdout for inspection before running `kubectl apply -k <dir>`."
  },
  {
    id: "q48",
    cert: "CKA",
    topic: "Cluster Architecture",
    prompt: "In Helm, how do you inspect all configurable default parameters of chart `bitnami/nginx` before installing it?",
    options: ["helm list bitnami/nginx", "helm show values bitnami/nginx", "helm describe bitnami/nginx", "helm get all bitnami/nginx"],
    answer: 1,
    explain: "`helm show values <chart>` prints the chart's default `values.yaml` so you know exact keys to override via `--set` or `-f`."
  },
  {
    id: "q49",
    cert: "CKA",
    topic: "Workloads & Scheduling",
    prompt: "Your HorizontalPodAutoscaler (`kubectl get hpa`) displays `TARGETS: <unknown>/60%` even though `metrics-server` is Running. What is the most common cause?",
    options: [
      "The Deployment has no `livenessProbe`",
      "The Deployment containers do not define `resources.requests.cpu`",
      "The namespace lacks a ResourceQuota",
      "HPA only works on StatefulSets"
    ],
    answer: 1,
    explain: "Utilization-based HPA computes `currentUsage / requests.cpu`. Without `resources.requests.cpu` set on the Pod template, Kubernetes cannot calculate a percentage and reports `<unknown>`."
  },
  {
    id: "q50",
    cert: "CKA",
    topic: "Services & Networking",
    prompt: "Under a NetworkPolicy's `ingress.from:` list, what is the difference between putting `namespaceSelector` and `podSelector` in ONE list item vs TWO items prefixed with `-`?",
    options: [
      "No difference; YAML merges them",
      "One list item combines them with logical AND; two separate `-` items combine them with logical OR",
      "Two `-` items is a syntax error",
      "One list item denies both selectors"
    ],
    answer: 1,
    explain: "This is the #1 NetworkPolicy exam bug! One `-` item (`namespaceSelector` + `podSelector`) requires BOTH to match (AND); separate `-` items match EITHER (OR), potentially opening access to every pod in the namespace."
  },
  {
    id: "q51",
    cert: "CKA",
    topic: "Storage",
    prompt: "Why does a PVC referencing a StorageClass with `volumeBindingMode: WaitForFirstConsumer` remain in `Pending` right after creation?",
    options: [
      "The CSI driver is broken",
      "It intentionally waits until a Pod mounts the PVC so the volume is provisioned in the Pod's scheduled topology/zone",
      "The PVC exceeded the namespace quota",
      "StorageClass names must end in `-default`"
    ],
    answer: 1,
    explain: "`WaitForFirstConsumer` delays binding and dynamic provisioning until `kube-scheduler` picks a node for the consuming Pod, avoiding cross-zone scheduling failures."
  },
  {
    id: "q52",
    cert: "CKA",
    topic: "Cluster Architecture",
    prompt: "When preparing a worker node for a `kubeadm` upgrade, which `kubectl drain` flags are normally needed when DaemonSets and local emptyDir pods exist?",
    options: [
      "kubectl drain <node> --force-all",
      "kubectl drain <node> --ignore-daemonsets --delete-emptydir-data",
      "kubectl cordon <node> --evict",
      "kubectl taint node <node> drain:NoSchedule"
    ],
    answer: 1,
    explain: "`kubectl drain` refuses to evict DaemonSet pods (which belong on every node) or pods using local `emptyDir` unless `--ignore-daemonsets` and `--delete-emptydir-data` are explicitly passed."
  },
  {
    id: "q53",
    cert: "CKA",
    topic: "Cluster Architecture",
    prompt: "After restoring an etcd snapshot to `--data-dir=/var/lib/etcd-restored`, what must you update in `/etc/kubernetes/manifests/etcd.yaml`?",
    options: [
      "Delete the etcd static pod manifest",
      "Update the `etcd-data` volume's `hostPath.path` to `/var/lib/etcd-restored`",
      "Change `--listen-client-urls` to port 6443",
      "Run `kubectl apply -f /etc/kubernetes/manifests/etcd.yaml`"
    ],
    answer: 1,
    explain: "Pointing the `etcd-data` hostPath volume to `/var/lib/etcd-restored` maps the restored data into the container's `/var/lib/etcd` mountPath and causes kubelet to automatically restart the static pod."
  },
  {
    id: "q54",
    cert: "CKA",
    topic: "Workloads & Scheduling",
    prompt: "A container terminates repeatedly with `Reason: OOMKilled` and `Exit Code: 137`. What happened?",
    options: [
      "The container exceeded its CPU limit",
      "The container exceeded its memory limit and was killed by the Linux kernel OOM killer (SIGKILL = 128 + 9)",
      "The container image was deleted from the registry",
      "The readinessProbe returned HTTP 500"
    ],
    answer: 1,
    explain: "Memory is incompressible: exceeding `resources.limits.memory` triggers a cgroup OOM kill (SIGKILL -> exit code 137). CPU limits only throttle."
  },
  {
    id: "q55",
    cert: "CKA",
    topic: "Workloads & Scheduling",
    prompt: "Which Pod QoS class is assigned when EVERY container in a Pod sets `requests == limits` for both CPU and memory?",
    options: ["BestEffort", "Burstable", "Guaranteed", "Critical"],
    answer: 2,
    explain: "`Guaranteed` pods are evicted LAST under node memory pressure, followed by `Burstable`, with `BestEffort` (no requests/limits) evicted first."
  },
  {
    id: "q56",
    cert: "CKA",
    topic: "Workloads & Scheduling",
    prompt: "What happens when a ConfigMap is updated after being mounted into a Pod using `volumeMounts[].subPath`?",
    options: [
      "The file inside the Pod updates automatically within 60 seconds",
      "The file mounted via `subPath` does NOT auto-update until the Pod is recreated",
      "The Pod is automatically restarted by kubelet",
      "Kubernetes rejects ConfigMap edits while mounted"
    ],
    answer: 1,
    explain: "Directory-mounted ConfigMaps update via atomic symlink swaps, but `subPath` bind-mounts a single file directly and therefore never receives live updates."
  },
  {
    id: "q57",
    cert: "CKA",
    topic: "Cluster Architecture",
    prompt: "How do you quickly inspect the fields and schema of a newly installed Custom Resource `Widget` provided by an Operator?",
    options: ["kubectl describe crd widgets --schema", "kubectl explain widget.spec --recursive", "helm show widget", "crictl inspect widget"],
    answer: 1,
    explain: "`kubectl explain <kind>.<field>` reads the OpenAPI v3 schema published by the CRD directly from the API server."
  },
  {
    id: "q58",
    cert: "CKA",
    topic: "Troubleshooting",
    prompt: "`kubectl` returns `The connection to the server 10.0.0.10:6443 was refused` right after editing `kube-apiserver.yaml`. How do you diagnose why the API server won't start?",
    options: [
      "Run `kubectl logs kube-apiserver -n kube-system`",
      "SSH to the control-plane node and inspect `crictl ps -a`, `crictl logs <id>`, and `journalctl -u kubelet`",
      "Delete `/etc/kubernetes/admin.conf`",
      "Restart CoreDNS"
    ],
    answer: 1,
    explain: "When the API server is down, `kubectl` cannot work. Drop to the runtime layer (`crictl ps -a` + `crictl logs`) and kubelet journal to see the exact invalid flag or YAML error."
  },

  // ==================== NEW CKS QUESTIONS (q59-q75) ====================
  {
    id: "q59",
    cert: "CKS",
    topic: "Pod Security & Isolation",
    prompt: "In an `EncryptionConfiguration` for etcd encryption at rest, what happens if `identity: {}` is listed BEFORE `aescbc:` under `providers:`?",
    options: [
      "Secrets are encrypted with AES-CBC and identity is ignored",
      "ALL newly written Secrets are stored in PLAINTEXT because Kubernetes encrypts writes with the FIRST provider",
      "kube-apiserver refuses to start",
      "Existing secrets are deleted"
    ],
    answer: 1,
    explain: "The FIRST provider in `providers:` is used to encrypt all new writes; subsequent providers are only tried in order during reads. Always put `aescbc:` (or `kms:`) FIRST and `identity: {}` LAST."
  },
  {
    id: "q60",
    cert: "CKS",
    topic: "Pod Security & Isolation",
    prompt: "After enabling etcd `EncryptionConfiguration` on `kube-apiserver`, why are Secrets created BEFORE the change still readable in plaintext inside etcd?",
    options: [
      "EncryptionConfiguration only encrypts ConfigMaps",
      "Secrets are only encrypted on write; you must rewrite existing Secrets with `kubectl get secrets -A -o json | kubectl replace -f -`",
      "etcd caches plaintext for 24 hours",
      "You forgot to restart kube-scheduler"
    ],
    answer: 1,
    explain: "Enabling the encryption provider does not retroactively encrypt existing keys in etcd — re-applying/replacing all Secrets forces `kube-apiserver` to write them back encrypted."
  },
  {
    id: "q61",
    cert: "CKS",
    topic: "Monitoring & Runtime Security",
    prompt: "In a Kubernetes `AuditPolicy`, how are multiple rules evaluated, and what level should you use for `secrets`?",
    options: [
      "Last matching rule wins; log secrets at `RequestResponse`",
      "First matching rule wins (top-to-bottom); log secrets at `Metadata` so secret values are NOT leaked into audit logs",
      "All matching rules merge; log secrets at `Request`",
      "Rules are evaluated alphabetically"
    ],
    answer: 1,
    explain: "Audit rules are short-circuit top-down (first match wins). Always keep `secrets` at `Metadata` so logs record WHO accessed WHICH secret without dumping plaintext secret contents."
  },
  {
    id: "q62",
    cert: "CKS",
    topic: "Supply Chain Security",
    prompt: "In an `ImagePolicyWebhook` `AdmissionConfiguration`, what does setting `defaultAllow: false` enforce?",
    options: [
      "Allows images from Docker Hub by default",
      "Fail-closed (implicit deny): rejects Pod creation if the external image scanner backend is unreachable or errors out",
      "Disables TLS verification to the webhook",
      "Allows `:latest` tags only"
    ],
    answer: 1,
    explain: "`defaultAllow: false` ensures security fails CLOSED — if the webhook backend is down, unverified images cannot slip into the cluster."
  },
  {
    id: "q63",
    cert: "CKS",
    topic: "Supply Chain Security",
    prompt: "Which command generates an SPDX JSON Software Bill of Materials (SBOM) for container image `alpine:3.20` using Trivy?",
    options: [
      "trivy sbom create alpine:3.20",
      "trivy image --format spdx-json -o sbom.json alpine:3.20",
      "trivy config --spdx alpine:3.20",
      "kubectl sbom alpine:3.20"
    ],
    answer: 1,
    explain: "`trivy image --format spdx-json` (or `--format cyclonedx`) generates a standardized SBOM file that can also be scanned offline later via `trivy sbom sbom.json`."
  },
  {
    id: "q64",
    cert: "CKS",
    topic: "Monitoring & Runtime Security",
    prompt: "Where should you add or override custom Falco runtime detection rules without modifying vendor defaults, and how do you validate syntax first?",
    options: [
      "Edit `/etc/falco/falco_rules.yaml` directly and reboot",
      "Edit `/etc/falco/falco_rules.local.yaml` and validate with `falco -V /etc/falco/falco_rules.local.yaml`",
      "Create a ConfigMap named `falco-override` in `default`",
      "Edit `/etc/apparmor.d/falco`"
    ],
    answer: 1,
    explain: "Falco loads `falco_rules.local.yaml` after default rules so custom rules and overrides remain upgrade-safe. Always run `falco -V` before restarting the daemon."
  },
  {
    id: "q65",
    cert: "CKS",
    topic: "System Hardening",
    prompt: "You loaded a custom AppArmor profile on the control plane node, but your Pod scheduled on `worker-1` stays blocked/unconfined. Why?",
    options: [
      "AppArmor only works on control-plane pods",
      "AppArmor profiles are enforced by the host Linux kernel and must be loaded with `apparmor_parser` on EVERY worker node where the Pod can run",
      "AppArmor requires `privileged: true`",
      "AppArmor only applies to DaemonSets"
    ],
    answer: 1,
    explain: "The Kubernetes API server does not distribute AppArmor profiles to nodes automatically — each target worker node's kernel must have the profile loaded via `apparmor_parser -q`."
  },
  {
    id: "q66",
    cert: "CKS",
    topic: "System Hardening",
    prompt: "When configuring a `Localhost` Seccomp profile (`localhostProfile: profiles/audit.json`) on a Pod, where does `kubelet` look for that file on the worker node?",
    options: [
      "/etc/kubernetes/seccomp/profiles/audit.json",
      "/var/lib/kubelet/seccomp/profiles/audit.json",
      "/etc/apparmor.d/profiles/audit.json",
      "/tmp/profiles/audit.json"
    ],
    answer: 1,
    explain: "`localhostProfile` is always resolved relative to `/var/lib/kubelet/seccomp/` on the worker node."
  },
  {
    id: "q67",
    cert: "CKS",
    topic: "Pod Security & Isolation",
    prompt: "How do you enforce the `restricted` Pod Security Standard on namespace `finance` using Pod Security Admission?",
    options: [
      "Create a PodSecurityPolicy named `restricted` in `finance`",
      "Label namespace `finance` with `pod-security.kubernetes.io/enforce=restricted`",
      "Annotate the Deployment with `security=restricted`",
      "Enable `--enable-psp=true` on kube-apiserver"
    ],
    answer: 1,
    explain: "PodSecurityPolicy was removed in K8s 1.25. Built-in Pod Security Admission is controlled via namespace labels (`enforce`, `audit`, `warn`)."
  },
  {
    id: "q68",
    cert: "CKS",
    topic: "Pod Security & Isolation",
    prompt: "Which two technologies are specifically tested in modern CKS for encrypting Pod-to-Pod network traffic (at L3/L4 eBPF vs L7 sidecar mTLS)?",
    options: [
      "Flannel and CoreDNS",
      "Cilium (transparent WireGuard/IPsec eBPF encryption) and Istio (`PeerAuthentication` with `mtls.mode: STRICT`)",
      "kube-proxy and MetalLB",
      "Helm and Kustomize"
    ],
    answer: 1,
    explain: "Cilium provides transparent kernel-level L3/L4 encryption between nodes via eBPF, while Istio enforces L7 mutual TLS with Envoy sidecars (`PeerAuthentication` `STRICT`)."
  },
  {
    id: "q69",
    cert: "CKS",
    topic: "Pod Security & Isolation",
    prompt: "Why would you assign an untrusted multi-tenant workload a `RuntimeClass` with `handler: runsc` (gVisor) or `kata`?",
    options: [
      "To increase raw disk I/O speed",
      "To isolate container syscalls from the shared host Linux kernel via a user-space kernel or lightweight microVM",
      "To allow the container to mount `/var/run/docker.sock`",
      "To bypass RBAC checks"
    ],
    answer: 1,
    explain: "Standard containers share the host kernel directly. Sandboxed runtimes like gVisor (`runsc`) and Kata Containers add a strong kernel isolation boundary against container-escape exploits."
  },
  {
    id: "q70",
    cert: "CKS",
    topic: "Cluster Setup & CIS",
    prompt: "A `kube-bench` node audit reports FAIL on `kubelet` anonymous auth and read-only port. Which settings in `/var/lib/kubelet/config.yaml` remediate this?",
    options: [
      "`authentication.anonymous.enabled: false`, `authorization.mode: Webhook`, `readOnlyPort: 0`",
      "`authentication.anonymous.enabled: true`, `authorization.mode: AlwaysAllow`, `readOnlyPort: 10255`",
      "`protectKernelDefaults: false`, `readOnlyPort: 80`",
      "`anonymousAuth: allow`"
    ],
    answer: 0,
    explain: "Disabling anonymous auth, switching authorization from `AlwaysAllow` to `Webhook`, and setting `readOnlyPort: 0` shuts down unauthenticated access to kubelet's API."
  },
  {
    id: "q71",
    cert: "CKS",
    topic: "Cluster Setup & CIS",
    prompt: "How do you prevent Pods in namespace `prod` from stealing cloud node IAM credentials via SSRF against the link-local metadata endpoint?",
    options: [
      "Set `hostNetwork: true` on all Pods",
      "Apply an Egress NetworkPolicy using `ipBlock: { cidr: 0.0.0.0/0, except: [169.254.169.254/32] }`",
      "Delete the `default` ServiceAccount",
      "Disable CoreDNS"
    ],
    answer: 1,
    explain: "Excluding `169.254.169.254/32` from allowed egress blocks pods from querying the cloud instance metadata service while keeping normal outbound access intact."
  },
  {
    id: "q72",
    cert: "CKS",
    topic: "RBAC & Hardening",
    prompt: "Why should you set `automountServiceAccountToken: false` on ServiceAccounts or Pods that do not call the Kubernetes API?",
    options: [
      "It makes container images smaller",
      "It prevents a compromised container from reading `/var/run/secrets/kubernetes.io/serviceaccount/token` to pivot against the Kubernetes API",
      "It encrypts container stdout logs",
      "It is required for Readiness Probes to pass"
    ],
    answer: 1,
    explain: "Without a mounted JWT token, an attacker who gains RCE inside an app container has zero Kubernetes API credentials to enumerate or escalate privileges."
  },
  {
    id: "q73",
    cert: "CKS",
    topic: "RBAC & Hardening",
    prompt: "What is the security difference between binding a `ClusterRole` via a `RoleBinding` vs a `ClusterRoleBinding`?",
    options: [
      "A RoleBinding cannot reference a ClusterRole",
      "A `RoleBinding` scopes the `ClusterRole`'s permissions strictly to that single namespace, whereas a `ClusterRoleBinding` grants them cluster-wide",
      "A ClusterRoleBinding only applies to the `default` namespace",
      "They grant identical scope"
    ],
    answer: 1,
    explain: "Reusing a `ClusterRole` (like `view` or `edit`) inside a namespace-scoped `RoleBinding` is a Kubernetes best practice — it avoids duplicating Roles while keeping least privilege confined to one namespace."
  },
  {
    id: "q74",
    cert: "CKS",
    topic: "Cluster Setup & CIS",
    prompt: "Before installing a downloaded Kubernetes binary like `kubelet`, how do you verify its cryptographic integrity against the official release hash?",
    options: [
      "Run `ls -lh /usr/bin/kubelet`",
      "Compare `sha512sum /usr/bin/kubelet` against the official published SHA512 checksum",
      "Run `kubelet --verify-binary`",
      "Check if the file is owned by root"
    ],
    answer: 1,
    explain: "Comparing `sha512sum` (or `sha256sum`) against the official Kubernetes release checksum confirms the binary has not been tampered with in transit or storage."
  },
  {
    id: "q75",
    cert: "CKS",
    topic: "Pod Security & Isolation",
    prompt: "Which native Kubernetes 1.30+ admission mechanism enforces custom CEL policy expressions directly inside `kube-apiserver` without deploying external webhook pods?",
    options: [
      "PodSecurityPolicy",
      "ValidatingAdmissionPolicy + ValidatingAdmissionPolicyBinding",
      "MutatingCronJob",
      "NetworkPolicy"
    ],
    answer: 1,
    explain: "`ValidatingAdmissionPolicy` evaluates Common Expression Language (CEL) rules in-process inside `kube-apiserver`, reducing operational complexity and webhook latency."
  },
  {
    id: "q76",
    cert: "CKS",
    topic: "Cluster Setup & CIS",
    prompt: "Which command creates the proper Kubernetes Secret type for terminating HTTPS/TLS traffic on an Ingress resource?",
    options: [
      "kubectl create secret generic web-tls --from-file=tls.crt --from-file=tls.key",
      "kubectl create secret tls web-tls --cert=tls.crt --key=tls.key",
      "kubectl create configmap web-tls --from-file=tls.crt",
      "kubectl create ingress-tls web-tls"
    ],
    answer: 1,
    explain: "`kubectl create secret tls` creates a `kubernetes.io/tls` Secret with the exact required keys (`tls.crt` and `tls.key`) expected by Ingress controllers."
  },
  {
    id: "q77",
    cert: "CKS",
    topic: "Supply Chain Security",
    prompt: "Why are distroless images paired with multi-stage Docker builds recommended for production CKS hardening?",
    options: [
      "They automatically run containers as root",
      "They exclude build compilers, package managers (`apt`/`apk`), and shells (`/bin/sh`), drastically shrinking CVE count and post-exploitation tooling",
      "They eliminate the need for RBAC",
      "They encrypt network traffic automatically"
    ],
    answer: 1,
    explain: "Multi-stage builds keep compilers/SDKs out of the final image, and distroless bases strip shells and OS packages so both attack surface and CVE surface drop dramatically."
  },
  {
    id: "q78",
    cert: "CKS",
    topic: "RBAC & Hardening",
    prompt: "Which pair of `kube-apiserver` flags ensures anonymous requests are rejected and authorization uses Node + RBAC (not AlwaysAllow)?",
    options: [
      "`--anonymous-auth=true` and `--authorization-mode=AlwaysAllow`",
      "`--anonymous-auth=false` and `--authorization-mode=Node,RBAC`",
      "`--insecure-port=8080` and `--authorization-mode=ABAC`",
      "`--profiling=true` and `--allow-privileged=true`"
    ],
    answer: 1,
    explain: "`--anonymous-auth=false` disables unauthenticated requests and `--authorization-mode=Node,RBAC` enforces both NodeRestriction/Node authorizer and RBAC."
  },
  {
    id: "q79",
    cert: "CKS",
    topic: "Monitoring & Runtime Security",
    prompt: "You enforce `readOnlyRootFilesystem: true` for runtime immutability, but the app crashes trying to write temporary session files to `/tmp`. Best secure fix?",
    options: [
      "Set `readOnlyRootFilesystem: false` and `privileged: true`",
      "Keep `readOnlyRootFilesystem: true` and mount a writable `emptyDir` volume specifically at `/tmp`",
      "Mount the host's `/tmp` via `hostPath`",
      "Run the container as UID 0"
    ],
    answer: 1,
    explain: "Mounting an `emptyDir` at `/tmp` (optionally with `sizeLimit`) keeps the container root filesystem immutable against binary tampering while giving the app a clean scratch directory."
  }
];
