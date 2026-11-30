window.EXAM_DATA = window.EXAM_DATA || {};

window.EXAM_DATA.quizBank = [
  // ==================== LEGACY q1-q24 (PRESERVED IDs, UPGRADED DISTRACTORS) ====================
  {
    id: "q1",
    cert: "LFCS",
    topic: "Linux Storage",
    prompt: "Which command checks inode usage for `/var`?",
    options: ["df -h /var", "df -i /var", "du -sh /var", "lsblk -f /var"],
    answer: 1,
    explain: "`df -i` reports inode usage. Inode exhaustion causes 'No space left on device' errors even when `df -h` shows free block capacity."
  },
  {
    id: "q2",
    cert: "LFCS",
    topic: "Linux Operations",
    prompt: "Fastest first check to inspect a failed systemd service's state, exit code, and recent log lines?",
    options: ["systemctl daemon-reload", "journalctl -b --no-pager", "systemctl status <unit>", "systemctl list-unit-files"],
    answer: 2,
    explain: "`systemctl status <unit>` immediately reveals Active/Loaded state, MainPID, exit code, and the last several journal lines."
  },
  {
    id: "q3",
    cert: "CKA",
    topic: "Troubleshooting",
    prompt: "A Service shows `<none>` in `kubectl get endpoints <svc>`. What is the most likely root cause to inspect first?",
    options: [
      "The Service `spec.selector` does not match Pod labels, or backing Pods are failing their `readinessProbe`",
      "CoreDNS pods are missing a `ClusterRoleBinding`",
      "The cluster CNI CIDR overlaps with the node subnet",
      "The Deployment lacks a `PodDisruptionBudget`"
    ],
    answer: 0,
    explain: "A Service only routes to Pods whose labels match `spec.selector` AND whose `readinessProbe` is passing — not-ready Pods stay in the EndpointSlice with `ready: false` (and `kubectl get endpoints` shows `<none>`). Prefer `kubectl get endpointslices -l kubernetes.io/service-name=<svc>`; the Endpoints API is deprecated since v1.33."
  },
  {
    id: "q4",
    cert: "CKA",
    topic: "Troubleshooting",
    prompt: "A Pod is stuck in `Pending`. Which command immediately exposes the scheduler's `FailedScheduling` reason?",
    options: [
      "kubectl logs <pod> --previous",
      "kubectl exec <pod> -- dmesg",
      "kubectl top pod <pod>",
      "kubectl describe pod <pod>"
    ],
    answer: 3,
    explain: "`kubectl describe pod` shows the Events table where `kube-scheduler` logs exact causes (insufficient CPU/RAM, untolerated taints, affinity conflict, or unbound PVC)."
  },
  {
    id: "q5",
    cert: "CKA",
    topic: "Workloads & Scheduling",
    prompt: "Which Kubernetes workload controller natively manages ReplicaSets, rolling updates, and revision rollbacks?",
    options: ["ReplicaSet", "DaemonSet", "Deployment", "Job"],
    answer: 2,
    explain: "Deployments declaratively manage ReplicaSets and provide `kubectl rollout status/history/pause/resume/undo` controls."
  },
  {
    id: "q6",
    cert: "CKS",
    topic: "Cluster Hardening",
    prompt: "Which command evaluates whether a specific ServiceAccount is authorized to perform a Kubernetes API verb on a resource?",
    options: [
      "kubectl auth reconcile --as=system:serviceaccount:<ns>:<sa>",
      "kubectl auth can-i <verb> <resource> --as=system:serviceaccount:<ns>:<sa>",
      "kubectl describe rolebinding --verify-sa",
      "kubectl get subjectaccessreview <sa>"
    ],
    answer: 1,
    explain: "`kubectl auth can-i` submits a SubjectAccessReview to the API server and evaluates real RBAC rules for the impersonated identity."
  },
  {
    id: "q7",
    cert: "LFCS",
    topic: "Linux Storage",
    prompt: "Why pass `-x` (`--one-file-system`) to `du` when investigating a full `/var` partition?",
    options: [
      "To exclude hidden dotfiles and symlinks",
      "To report exact 512-byte blocks instead of human units",
      "To stay on the same filesystem without crossing into separate mount points",
      "To include extended POSIX ACL metadata"
    ],
    answer: 2,
    explain: "`-x` prevents `du` from descending into separate mounted filesystems (like `/var/lib/kubelet` or NFS mounts) so you isolate what actually consumes `/var`."
  },
  {
    id: "q8",
    cert: "CKA",
    topic: "Troubleshooting",
    prompt: "A Pod is in `CrashLoopBackOff`. Which command retrieves stdout/stderr from the container instance that just died?",
    options: [
      "kubectl logs <pod> --previous",
      "kubectl describe pod <pod> --logs",
      "kubectl attach <pod> --terminated",
      "kubectl events --for=pod/<pod> --stdout"
    ],
    answer: 0,
    explain: "`--previous` (`-p`) fetches logs from the previous terminated container instance, where the fatal crash error is usually printed."
  },
  {
    id: "q9",
    cert: "CKA",
    topic: "Services & Networking",
    prompt: "A standard Kubernetes `NetworkPolicy` enforces traffic rules at which scope?",
    options: [
      "Cluster-wide across all namespaces simultaneously",
      "Selected Pods inside the NetworkPolicy's own namespace",
      "Host-level SSH and kubelet ports on worker nodes",
      "L7 HTTP paths and headers on Ingress controllers"
    ],
    answer: 1,
    explain: "Standard Kubernetes `NetworkPolicy` is namespace-scoped and operates at L3/L4 for Pods matched by `spec.podSelector` (enforced by a compliant CNI like Calico or Cilium)."
  },
  {
    id: "q10",
    cert: "LFCS",
    topic: "Linux Storage",
    prompt: "Best quick verification command pair after cleaning up a full `/var` disk?",
    options: [
      "du -sh /var && sync",
      "lsblk -f && blkid",
      "df -h /var && systemctl --failed",
      "mount -a && free -h"
    ],
    answer: 2,
    explain: "`df -h /var` confirms blocks were actually reclaimed (not held by deleted-open descriptors), and `systemctl --failed` shows if any daemons crashed while disk was full."
  },
  {
    id: "q11",
    cert: "CKA",
    topic: "Troubleshooting",
    prompt: "A PersistentVolumeClaim stays `Pending` indefinitely. Which combination of factors should you inspect first in `kubectl describe pvc`?",
    options: [
      "ServiceAccount token audience and RBAC bindings",
      "StorageClass match, PV capacity/accessModes, provisioner health, and `volumeBindingMode`",
      "Deployment `maxUnavailable` and `revisionHistoryLimit`",
      "CoreDNS `Corefile` forwarders and `ndots`"
    ],
    answer: 1,
    explain: "Unbound PVCs are typically caused by mismatched `storageClassName`/`accessModes`, insufficient PV capacity, a broken CSI provisioner, or `WaitForFirstConsumer` waiting for a Pod."
  },
  {
    id: "q12",
    cert: "CKS",
    topic: "Cluster Hardening",
    prompt: "Least-privilege API authorization for users and ServiceAccounts in Kubernetes is primarily enforced by:",
    options: [
      "Pod Security Admission labels",
      "NetworkPolicies and CiliumNetworkPolicies",
      "LimitRanges and ResourceQuotas",
      "RBAC Roles, ClusterRoles, and Bindings"
    ],
    answer: 3,
    explain: "RBAC is strictly additive — bind only the exact verbs, API groups, resources, and `resourceNames` each identity requires."
  },
  {
    id: "q13",
    cert: "CKA",
    topic: "Troubleshooting",
    prompt: "A Pod stays `Pending` with event `0/3 nodes are available: 3 Insufficient cpu`. What is `kube-scheduler` comparing against node allocatable CPU?",
    options: [
      "The Pod's `resources.requests.cpu` (sum of container requests)",
      "The Pod's `resources.limits.cpu`",
      "Live CPU utilization reported by `metrics-server`",
      "The namespace `ResourceQuota` hard limit"
    ],
    answer: 0,
    explain: "`kube-scheduler` matches Pod `resources.requests` (not limits or live CPU usage) against each node's unallocated capacity."
  },
  {
    id: "q14",
    cert: "CKA",
    topic: "Workloads & Scheduling",
    prompt: "A node taint `env=prod:NoSchedule` prevents new Pods from scheduling there unless the Pod defines:",
    options: [
      "A matching `nodeSelector` label `env: prod`",
      "A higher `PriorityClass` value",
      "A matching `toleration` for key `env`, value `prod`, effect `NoSchedule`",
      "A `PodDisruptionBudget` with `minAvailable: 1`"
    ],
    answer: 2,
    explain: "A matching toleration permits scheduling onto the tainted node (though you must pair it with `nodeSelector`/`nodeAffinity` if you want to attract Pods exclusively there)."
  },
  {
    id: "q15",
    cert: "CKA",
    topic: "Storage",
    prompt: "Which PersistentVolume `reclaimPolicy` preserves underlying storage data after its bound PVC is deleted?",
    options: ["Delete", "Retain", "WaitForFirstConsumer", "Immediate"],
    answer: 1,
    explain: "`Retain` keeps the backing volume and transitions the PV to `Released` status for manual data recovery or reclamation."
  },
  {
    id: "q16",
    cert: "CKA",
    topic: "Troubleshooting",
    prompt: "A Pod can curl a Service by ClusterIP, but fails to resolve `<svc>.<ns>.svc.cluster.local`. First things to inspect?",
    options: [
      "kube-scheduler logs and node taints",
      "etcd peer certificates and Raft leader status",
      "kubelet `staticPodPath` on the worker node",
      "CoreDNS pods, `kube-dns` Service/Endpoints, `/etc/resolv.conf`, and Egress NetworkPolicies on port 53"
    ],
    answer: 3,
    explain: "Working IP connectivity with failing hostname lookup isolates the issue to CoreDNS pods/Corefile, `kube-dns` endpoints, or an Egress NetworkPolicy blocking UDP/TCP 53."
  },
  {
    id: "q17",
    cert: "CKA",
    topic: "Troubleshooting",
    prompt: "An Ingress resource is created without errors, but `kubectl get ing` shows no `ADDRESS` and external requests return 404/timeout. Most likely cause?",
    options: [
      "No running Ingress Controller matching `spec.ingressClassName`",
      "Missing `ReferenceGrant` in the same namespace",
      "Missing `NetworkPolicy` allowing egress to port 53",
      "The backing Service is `ClusterIP` instead of `NodePort`"
    ],
    answer: 0,
    explain: "Ingress resources are purely declarative — an Ingress Controller matching `spec.ingressClassName` must run to program routing and populate `status.loadBalancer`."
  },
  {
    id: "q18",
    cert: "CKA",
    topic: "Cluster Architecture",
    prompt: "Which command saves a consistent backup snapshot of a TLS-secured etcd cluster?",
    options: [
      "kubectl snapshot etcd --output=/tmp/etcd.db",
      "ETCDCTL_API=3 etcdctl snapshot save <file> --endpoints=... --cacert=... --cert=... --key=...",
      "kubeadm etcd backup --file=/tmp/etcd.db",
      "etcdutl snapshot save <file> --data-dir=/var/lib/etcd"
    ],
    answer: 1,
    explain: "`etcdctl snapshot save` connects to the live etcd endpoint over mTLS (`--endpoints`, `--cacert`, `--cert`, `--key`), whereas `etcdutl` performs offline `snapshot restore` and `snapshot status`."
  },
  {
    id: "q19",
    cert: "CKA",
    topic: "Cluster Architecture",
    prompt: "What is the mandatory upgrade order during a `kubeadm` minor-version upgrade (e.g., `v1.36` → `v1.37`)?",
    options: [
      "Worker nodes first, then control plane nodes",
      "All `kubelet` packages first, then `kubeadm`",
      "Control plane first (`kubeadm` → `kubeadm upgrade apply` → `kubelet`/`kubectl`), then workers one by one (`kubeadm upgrade node`)",
      "All nodes simultaneously without draining"
    ],
    answer: 2,
    explain: "Kubernetes version skew forbids `kubelet` from being newer than `kube-apiserver`. Always upgrade the control plane first, then drain/upgrade/uncordon each worker."
  },
  {
    id: "q20",
    cert: "CKA",
    topic: "Cluster Architecture",
    prompt: "Which command prints a table of remaining validity dates for all control-plane certificates managed by `kubeadm`?",
    options: [
      "kubeadm certs check-expiration",
      "kubectl get csr --all-namespaces",
      "crictl inspect --certs",
      "openssl verify /etc/kubernetes/pki/*.crt"
    ],
    answer: 0,
    explain: "`kubeadm certs check-expiration` reports exact expiration dates and residual lifetimes for apiserver, etcd, front-proxy, and CA certs."
  },
  {
    id: "q21",
    cert: "CKS",
    topic: "Minimize Microservice Vulnerabilities",
    prompt: "Which Pod Security Standard profile enforces non-root execution, `allowPrivilegeEscalation: false`, dropping `ALL` capabilities, and seccomp?",
    options: ["Privileged", "Baseline", "Hardened", "Restricted"],
    answer: 3,
    explain: "The three official Pod Security Standards are `Privileged`, `Baseline`, and `Restricted` — `Restricted` enforces the strongest container hardening."
  },
  {
    id: "q22",
    cert: "CKS",
    topic: "Supply Chain Security",
    prompt: "Which combination best protects a cluster against mutable tag tampering and bloated OS CVEs in container images?",
    options: [
      "Setting `imagePullPolicy: Always` on `:latest` tags",
      "Multi-stage distroless builds, numeric non-root `USER`, `@sha256:` digest pinning, and CVE/signature verification",
      "Using full `ubuntu:24.04` base images so security patches can be run via `apt` inside running pods",
      "Disabling `readOnlyRootFilesystem` so runtime scanners can write temp files"
    ],
    answer: 1,
    explain: "Mutable tags can be silently overwritten. Multi-stage distroless images remove shells/package managers, numeric non-root `USER` satisfies `runAsNonRoot`, and `@sha256:` pins cryptographic content."
  },
  {
    id: "q23",
    cert: "CKA",
    topic: "Workloads & Scheduling",
    prompt: "What is the behavioral difference between a failing `readinessProbe` and a failing `livenessProbe`?",
    options: [
      "Readiness restarts the container; liveness removes the Pod from Service Endpoints",
      "Readiness removes the Pod IP from Service Endpoints without killing it; liveness restarts the container",
      "Readiness runs only once at startup; liveness runs continuously",
      "Liveness applies only to Deployments; readiness applies only to StatefulSets"
    ],
    answer: 1,
    explain: "Failing `readinessProbe` gates Service traffic until the container recovers; failing `livenessProbe` tells kubelet to kill and restart the container (while `startupProbe` protects slow-starting apps)."
  },
  {
    id: "q24",
    cert: "LFCS",
    topic: "Linux Networking",
    prompt: "Which command lists all listening TCP sockets with numeric ports and owning PIDs/process names?",
    options: ["ip -br link show", "ss -tlnp", "lsof -i UDP", "nmcli device status"],
    answer: 1,
    explain: "`ss -tlnp` (`-t` TCP, `-l` listening, `-n` numeric, `-p` process) is the fast modern replacement for `netstat`."
  },

  // ==================== LFCS EXPANDED BANK (q25-q44 + q80-q90 = 36 LFCS TOTAL incl. legacy) ====================
  {
    id: "q25",
    cert: "LFCS",
    topic: "Linux Storage",
    prompt: "Which single command extends an LVM Logical Volume by 2 GiB AND grows its mounted XFS or ext4 filesystem online?",
    options: [
      "lvextend -L +2G /dev/vg0/lv0",
      "vgextend -r +2G vg0",
      "lvextend -r -L +2G /dev/vg0/lv0",
      "resize2fs -L +2G /dev/vg0/lv0"
    ],
    answer: 2,
    explain: "The `-r` (`--resizefs`) flag instructs `lvextend` to invoke `xfs_growfs` or `resize2fs` automatically right after growing the LV."
  },
  {
    id: "q26",
    cert: "LFCS",
    topic: "Linux Storage",
    prompt: "Which statement about shrinking Linux filesystems is TRUE?",
    options: [
      "XFS can be shrunk online using `xfs_growfs -D`",
      "XFS cannot be shrunk; ext4 can only be shrunk offline after unmounting and running `e2fsck -f`",
      "Both XFS and ext4 can be shrunk safely while mounted read-write",
      "ext4 cannot be shrunk once placed on an LVM Logical Volume"
    ],
    answer: 1,
    explain: "XFS supports online expansion ONLY — shrinking requires backup, recreate smaller, and restore. ext4 supports offline shrinking after `e2fsck -f`."
  },
  {
    id: "q27",
    cert: "LFCS",
    topic: "Linux Storage",
    prompt: "After editing `/etc/fstab`, which command pair safely validates syntax and mounts all entries before rebooting?",
    options: [
      "findmnt --verify && mount -a",
      "blkid --reload && lsblk",
      "systemctl daemon-reload && swapon -a",
      "e2fsck -n /etc/fstab && mount -o remount /"
    ],
    answer: 0,
    explain: "`findmnt --verify` catches fstab syntax/UUID issues and `mount -a` tests mounting immediately while you still have a live shell."
  },
  {
    id: "q28",
    cert: "LFCS",
    topic: "Linux Storage",
    prompt: "`df -h /var` shows 100% full, yet `du -xhd1 /var` only accounts for 30% of the disk. What is the classic cause and diagnostic command?",
    options: [
      "A corrupt XFS superblock; run `xfs_repair /var` while mounted",
      "Reserved root blocks at 5%; run `tune2fs -l`",
      "Exhausted swap space; run `swapon --show`",
      "Deleted large files still held open by running processes; run `lsof +L1`"
    ],
    answer: 3,
    explain: "Unlinked files with open file descriptors (`link count = 0`) disappear from `du` directory walks, but their blocks remain allocated until the owning process closes them (`lsof +L1`)."
  },
  {
    id: "q29",
    cert: "LFCS",
    topic: "Linux Storage",
    prompt: "Which `/etc/fstab` mount option ensures the OS waits for network interfaces to come up before mounting an NFS or CIFS share at boot?",
    options: ["noauto", "_netdev", "nofail_net", "async"],
    answer: 1,
    explain: "`_netdev` tells systemd/mount that the filesystem requires network connectivity, preventing boot hangs."
  },
  {
    id: "q30",
    cert: "LFCS",
    topic: "Linux Users & Permissions",
    prompt: "What happens if you run `usermod -G docker alice` instead of `usermod -aG docker alice`?",
    options: [
      "Alice is REMOVED from all her existing supplementary groups except `docker`",
      "Nothing different; `-a` is implied whenever `-G` is passed",
      "Alice's primary group (`-g`) is changed to `docker`",
      "The command fails unless `alice` is logged out"
    ],
    answer: 0,
    explain: "Without `-a` (`--append`), `usermod -G` replaces the user's entire supplementary group list — easily stripping `sudo`/`wheel` access!"
  },
  {
    id: "q31",
    cert: "LFCS",
    topic: "Linux Users & Permissions",
    prompt: "What does setting `chmod 2770 /srv/team` (SGID bit `2`) enforce on a shared directory?",
    options: [
      "Executes scripts inside `/srv/team` with root privileges",
      "Prevents users from deleting files owned by other group members",
      "Forces newly created files inside `/srv/team` to inherit the directory's group owner",
      "Automatically grants POSIX ACL read access to all users"
    ],
    answer: 2,
    explain: "SGID (`2xxx`) on a directory enforces group inheritance on new children. Sticky bit (`1xxx`, like `/tmp`) blocks deleting others' files; SUID (`4xxx`) runs binaries as the file owner."
  },
  {
    id: "q32",
    cert: "LFCS",
    topic: "Linux Users & Permissions",
    prompt: "How do you grant user `bob` read+execute access on `/srv/ops` AND ensure all future files created inside inherit that ACL?",
    options: [
      "setfacl -R -m u:bob:rx /srv/ops",
      "setfacl -m u:bob:rx /srv/ops && setfacl -d -m u:bob:rx /srv/ops",
      "chmod g+rx /srv/ops && chgrp bob /srv/ops",
      "umask 027 /srv/ops"
    ],
    answer: 1,
    explain: "`setfacl -m` sets the access ACL on existing `/srv/ops`, while `-d` (`--default`) sets the default ACL inherited by newly created files/subdirectories."
  },
  {
    id: "q33",
    cert: "LFCS",
    topic: "Linux Users & Permissions",
    prompt: "Why should you always use `visudo -f /etc/sudoers.d/<file>` rather than editing `/etc/sudoers` directly with `vim`?",
    options: [
      "visudo automatically sets SELinux contexts on drop-ins",
      "visudo checks syntax before installing the file so a typo cannot lock out `sudo`",
      "vim cannot save files with `0440` permissions",
      "visudo reloads `sshd` automatically"
    ],
    answer: 1,
    explain: "A single syntax error in `/etc/sudoers` breaks `sudo` for everyone. `visudo` validates syntax before writing."
  },
  {
    id: "q34",
    cert: "LFCS",
    topic: "Linux Operations",
    prompt: "What is the update-safe way to override `Restart=always` for a package-managed systemd service like `nginx.service`?",
    options: [
      "Edit `/usr/lib/systemd/system/nginx.service` and run `systemctl reload nginx`",
      "Copy `/usr/lib/systemd/system/nginx.service` to `/run/systemd/system/`",
      "Run `systemctl edit nginx.service` to write a drop-in in `/etc/systemd/system/nginx.service.d/override.conf`",
      "Add `Restart=always` to `/etc/default/nginx`"
    ],
    answer: 2,
    explain: "Vendor units in `/usr/lib/systemd/system/` are overwritten by package updates, and `/run` is wiped on reboot. Drop-ins under `/etc/systemd/system/<unit>.d/` persist cleanly."
  },
  {
    id: "q35",
    cert: "LFCS",
    topic: "Linux Operations",
    prompt: "How do you enable `net.ipv4.ip_forward = 1` so it takes effect immediately AND survives reboot?",
    options: [
      "Run `sysctl -w net.ipv4.ip_forward=1` only",
      "Write `1` to `/proc/sys/net/ipv4/ip_forward` only",
      "Write `net.ipv4.ip_forward = 1` to `/etc/sysctl.d/99-forward.conf` and run `sysctl --system`",
      "Add `ip_forward=1` to `/etc/modules-load.d/net.conf`"
    ],
    answer: 2,
    explain: "`sysctl -w` and `/proc/sys/` edits are ephemeral. Persisting in `/etc/sysctl.d/*.conf` + running `sysctl --system` applies both now and across reboots."
  },
  {
    id: "q36",
    cert: "LFCS",
    topic: "Linux Operations",
    prompt: "You moved (`mv`) an HTML file from `/root/` into `/var/www/html/`, and Apache returns `403 Forbidden` despite `644` permissions on an SELinux-enforcing host. Why, and how do you fix it?",
    options: [
      "`mv` preserved the source `admin_home_t` SELinux label; run `restorecon -Rv /var/www/html`",
      "Apache requires `chmod 755` on HTML files under SELinux",
      "SELinux blocks files owned by `root`; `chown apache` fixes the context",
      "Run `setsebool -P httpd_enable_homedirs on`"
    ],
    answer: 0,
    explain: "`mv` retains the file's original SELinux context (`admin_home_t`), which `httpd_t` cannot read. `restorecon` resets labels to `/var/www/html`'s policy default (`httpd_sys_content_t`)."
  },
  {
    id: "q37",
    cert: "LFCS",
    topic: "Linux Networking",
    prompt: "Why might `getent hosts api.internal` resolve an IP while `dig api.internal` returns `NXDOMAIN`?",
    options: [
      "`dig` only queries AAAA (IPv6) records by default",
      "`getent` queries cached DNS records from `systemd-resolved` while `dig` bypasses cache",
      "`getent` honors `/etc/nsswitch.conf` (checking `/etc/hosts` first), whereas `dig` queries DNS servers directly",
      "`dig` ignores `/etc/resolv.conf`"
    ],
    answer: 2,
    explain: "`dig` and `nslookup` talk directly to DNS resolvers and skip `/etc/hosts`. `getent hosts` uses the OS libc resolver configured in `/etc/nsswitch.conf`."
  },
  {
    id: "q38",
    cert: "LFCS",
    topic: "Linux Networking",
    prompt: "You ran `firewall-cmd --permanent --add-port=8888/tcp`, yet incoming connections to port 8888 are still rejected. Why?",
    options: [
      "`firewalld` requires adding the port to both `public` and `trusted` zones",
      "`--permanent` updates disk config only; you must run `firewall-cmd --reload` to activate it in runtime",
      "Port 8888 requires `--add-rich-rule` instead of `--add-port`",
      "`firewalld` only applies permanent rules after reboot"
    ],
    answer: 1,
    explain: "In `firewalld`, `--permanent` writes to persistent XML without touching the active nftables ruleset until `firewall-cmd --reload` runs."
  },
  {
    id: "q39",
    cert: "LFCS",
    topic: "Linux Networking",
    prompt: "Before reloading `sshd` after editing `/etc/ssh/sshd_config.d/00-hardening.conf`, which command verifies syntax so you don't break SSH?",
    options: ["ssh-keygen -t", "systemctl verify sshd", "sshd -t", "ssh -G localhost"],
    answer: 2,
    explain: "`sshd -t` parses the full SSH daemon configuration and reports any invalid directive or line number before you reload. Then confirm the EFFECTIVE values with `sshd -T` — sshd keeps the first value it reads, so a low-numbered drop-in (`00-`) beats Ubuntu's `50-cloud-init.conf`."
  },
  {
    id: "q40",
    cert: "LFCS",
    topic: "Linux Operations",
    prompt: "What is the key difference between `kill -15 <pid>` (SIGTERM) and `kill -9 <pid>` (SIGKILL)?",
    options: [
      "SIGTERM asks the process to shut down cleanly (can be caught/handled); SIGKILL is enforced immediately by the kernel and cannot be caught",
      "SIGTERM only reloads config files; SIGKILL flushes open disk buffers",
      "SIGKILL stops child processes first; SIGTERM kills the process group",
      "SIGTERM requires root privileges; SIGKILL does not"
    ],
    answer: 0,
    explain: "Always try SIGTERM (15) first so daemons flush state and close sockets cleanly; reserve SIGKILL (9) for unresponsive processes."
  },
  {
    id: "q41",
    cert: "LFCS",
    topic: "Linux Networking",
    prompt: "Which command shows active upstream NTP peers, stratum, reachability, and clock offset on a Chrony-managed Linux host?",
    options: ["timedatectl --peers", "chronyc sources -v", "hwclock --show", "ntpstat --verbose"],
    answer: 1,
    explain: "`chronyc sources -v` (and `chronyc tracking`) inspects Chrony's upstream NTP sources and sync health."
  },
  {
    id: "q42",
    cert: "LFCS",
    topic: "Linux Essential Commands",
    prompt: "Which command inspects the subject, issuer, and expiration dates of a live remote HTTPS server's certificate (with SNI)?",
    options: [
      "openssl x509 -connect app.local:443 -dates",
      "openssl verify -servername app.local https://app.local",
      "curl --cert-dates https://app.local",
      "echo | openssl s_client -connect app.local:443 -servername app.local 2>/dev/null | openssl x509 -noout -subject -issuer -dates"
    ],
    answer: 3,
    explain: "`openssl s_client -connect host:443 -servername host` performs the TLS handshake with SNI and pipes the returned PEM cert into `openssl x509`."
  },
  {
    id: "q43",
    cert: "LFCS",
    topic: "Linux Storage",
    prompt: "What are the required permissions and commands to activate a new swap file `/swapfile`?",
    options: [
      "chmod 644 /swapfile && mkfs.swap /swapfile && mount -a",
      "chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile",
      "chmod 700 /swapfile && swapon --init /swapfile",
      "chown swap:swap /swapfile && lvcreate --swap /swapfile"
    ],
    answer: 1,
    explain: "Swap files must be root-only (`chmod 600`), formatted with `mkswap`, enabled with `swapon`, and persisted in `/etc/fstab` as `/swapfile none swap sw 0 0`."
  },
  {
    id: "q44",
    cert: "LFCS",
    topic: "Linux Essential Commands",
    prompt: "In `rsync -avz /srv/data/ /backup/data/`, what does the trailing slash on `/srv/data/` do?",
    options: [
      "Deletes unmatched files in the source directory",
      "Copies the CONTENTS of `/srv/data` directly into `/backup/data/` instead of creating `/backup/data/data/`",
      "Restricts rsync to a single filesystem",
      "Skips symbolic links inside `/srv/data`"
    ],
    answer: 1,
    explain: "A trailing `/` on an `rsync` source means 'copy contents of this directory'; omitting it copies the directory itself as a subdirectory."
  },

  // ==================== CKA EXPANDED BANK (q45-q58 + q91-q98 = 37 CKA TOTAL incl. legacy) ====================
  {
    id: "q45",
    cert: "CKA",
    topic: "Services & Networking",
    prompt: "In Kubernetes Gateway API, which resource defines L7 HTTP path/header matching, URL rewrite filters, and weighted backend splits?",
    options: ["GatewayClass", "Gateway", "HTTPRoute", "ReferenceGrant"],
    answer: 2,
    explain: "`GatewayClass` names the controller, `Gateway` configures ports/listeners/TLS, and `HTTPRoute` attaches via `parentRefs` to define L7 rules, filters, and weights."
  },
  {
    id: "q46",
    cert: "CKA",
    topic: "Services & Networking",
    prompt: "In Gateway API, what is required for an `HTTPRoute` in namespace `web` to reference a backend Service in a DIFFERENT namespace `api`?",
    options: [
      "A `ReferenceGrant` in the target namespace (`api`) permitting references from `HTTPRoute` in `web`",
      "A `ClusterRoleBinding` granting `get` on Services to the Gateway controller",
      "An annotation `gateway.networking.k8s.io/cross-ns: true` on the `HTTPRoute`",
      "Setting `externalTrafficPolicy: Local` on the backend Service"
    ],
    answer: 0,
    explain: "Gateway API blocks unauthorized cross-namespace backend or TLS Secret references unless an explicit `ReferenceGrant` exists in the target namespace."
  },
  {
    id: "q47",
    cert: "CKA",
    topic: "Cluster Architecture",
    prompt: "How do you render and inspect the final manifests of a Kustomize overlay at `./overlays/prod` WITHOUT applying them?",
    options: [
      "kubectl apply -k ./overlays/prod --dry-run=server",
      "kubectl kustomize ./overlays/prod",
      "helm template ./overlays/prod",
      "kubectl diff -f ./overlays/prod/kustomization.yaml"
    ],
    answer: 1,
    explain: "`kubectl kustomize <dir>` builds and prints the merged YAML to stdout for inspection before running `kubectl apply -k <dir>`."
  },
  {
    id: "q48",
    cert: "CKA",
    topic: "Cluster Architecture",
    prompt: "In Helm, how do you inspect all default configurable parameters of chart `metrics-server/metrics-server` before installing it?",
    options: [
      "helm inspect-defaults metrics-server/metrics-server",
      "helm list --values metrics-server/metrics-server",
      "helm show values metrics-server/metrics-server",
      "helm get values metrics-server/metrics-server"
    ],
    answer: 2,
    explain: "`helm show values <chart>` prints the chart's default `values.yaml` (`helm get values` only works on an already-installed release)."
  },
  {
    id: "q49",
    cert: "CKA",
    topic: "Troubleshooting",
    prompt: "`kubectl get hpa` shows `TARGETS: <unknown>/50%` even though `metrics-server` is Running and `kubectl top nodes` works. Most likely cause?",
    options: [
      "The Deployment has no `livenessProbe`",
      "HPA requires `autoscaling/v1` instead of `autoscaling/v2`",
      "The namespace is missing a `LimitRange`",
      "The Deployment containers do not define `resources.requests.cpu`"
    ],
    answer: 3,
    explain: "Utilization-based HPA computes `currentUsage / requests.cpu`. Without `resources.requests.cpu` on the Pod template, HPA cannot calculate a percentage and stays `<unknown>`."
  },
  {
    id: "q50",
    cert: "CKA",
    topic: "Services & Networking",
    prompt: "Under a NetworkPolicy's `ingress.from:` list, what changes when you put a hyphen `-` before `podSelector:` under `namespaceSelector:`?",
    options: [
      "YAML merges both fields identically either way",
      "One list item combines them with AND; two separate `-` list items combine them with OR",
      "Adding a second `-` fails Kubernetes API validation",
      "Two separate `-` items negate the `namespaceSelector`"
    ],
    answer: 1,
    explain: "One `-` item (`namespaceSelector` + `podSelector`) requires BOTH to match (AND). Splitting them into two `-` items creates an OR, accidentally allowing every pod in the matched namespace!"
  },
  {
    id: "q51",
    cert: "CKA",
    topic: "Storage",
    prompt: "Why does a newly created PVC using a StorageClass with `volumeBindingMode: WaitForFirstConsumer` remain in `Pending`?",
    options: [
      "It intentionally waits until a Pod mounts the PVC so the volume is provisioned in the Pod's scheduled node/zone",
      "The StorageClass lacks `allowVolumeExpansion: true`",
      "No `default` StorageClass annotation is set",
      "The CSI controller pod is stuck in `CrashLoopBackOff`"
    ],
    answer: 0,
    explain: "`WaitForFirstConsumer` delays binding and dynamic provisioning until `kube-scheduler` picks a node for the consuming Pod, preventing cross-zone topology mismatches."
  },
  {
    id: "q52",
    cert: "CKA",
    topic: "Cluster Architecture",
    prompt: "Which `kubectl drain` flags are typically required when preparing a worker node running DaemonSet pods and pods with local `emptyDir` volumes?",
    options: [
      "kubectl drain <node> --force --grace-period=0",
      "kubectl cordon <node> --evict-all",
      "kubectl drain <node> --ignore-daemonsets --delete-emptydir-data",
      "kubectl drain <node> --skip-system-pods"
    ],
    answer: 2,
    explain: "`kubectl drain` refuses to proceed when DaemonSet pods or `emptyDir`-backed pods exist unless `--ignore-daemonsets` and `--delete-emptydir-data` are passed."
  },
  {
    id: "q53",
    cert: "CKA",
    topic: "Cluster Architecture",
    prompt: "After restoring an etcd snapshot to `--data-dir=/var/lib/etcd-restored`, what must you edit in `/etc/kubernetes/manifests/etcd.yaml`?",
    options: [
      "Delete `etcd.yaml` and run `kubeadm init phase etcd local`",
      "Change `--listen-client-urls` to `https://0.0.0.0:2379`",
      "Run `kubectl apply -f /etc/kubernetes/manifests/etcd.yaml`",
      "Update the `etcd-data` volume's `hostPath.path` to `/var/lib/etcd-restored`"
    ],
    answer: 3,
    explain: "Updating `volumes[].hostPath.path` to `/var/lib/etcd-restored` maps the restored data into `/var/lib/etcd` inside the container and causes kubelet to restart etcd automatically."
  },
  {
    id: "q54",
    cert: "CKA",
    topic: "Troubleshooting",
    prompt: "A container terminates repeatedly with `Reason: OOMKilled` and `Exit Code: 137`. What enforced this at the Linux kernel level?",
    options: [
      "The container exceeded `limits.cpu` (`cpu.max` in cgroups v2)",
      "The container exceeded `limits.memory` (`memory.max` in cgroups v2), triggering the kernel OOM killer (SIGKILL = 128 + 9)",
      "The `livenessProbe` timed out three consecutive times",
      "The container tried to write to a `readOnlyRootFilesystem`"
    ],
    answer: 1,
    explain: "Memory is incompressible: exceeding `limits.memory` (`memory.max`) triggers a cgroup OOM kill (SIGKILL → Exit 137). CPU limits only throttle via `cpu.max`."
  },
  {
    id: "q55",
    cert: "CKA",
    topic: "Workloads & Scheduling",
    prompt: "Which Pod QoS class is assigned when EVERY container in a Pod sets `requests == limits` for both CPU and memory (evicted LAST under pressure)?",
    options: ["Guaranteed", "Burstable", "BestEffort", "SystemCritical"],
    answer: 0,
    explain: "`Guaranteed` pods (`requests == limits` on all containers) are evicted LAST under node memory pressure, followed by `Burstable`, then `BestEffort`."
  },
  {
    id: "q56",
    cert: "CKA",
    topic: "Workloads & Scheduling",
    prompt: "What happens when a ConfigMap is updated after being mounted into a Pod via `volumeMounts[].subPath`?",
    options: [
      "Kubelet updates the mounted file within `syncFrequency` (~60s)",
      "The Deployment automatically triggers a rolling restart",
      "The file mounted via `subPath` does NOT auto-update until the Pod is recreated",
      "The API server rejects edits to ConfigMaps referenced by `subPath`"
    ],
    answer: 2,
    explain: "Full directory mounts update asynchronously via atomic symlink swaps, whereas `subPath` bind-mounts a single file and never receives live ConfigMap updates."
  },
  {
    id: "q57",
    cert: "CKA",
    topic: "Cluster Architecture",
    prompt: "An Operator's Custom Resource `Widget` is applied, but nothing happens. Best two commands to inspect its schema and diagnose why it isn't reconciling?",
    options: [
      "kubectl explain widget.spec --recursive  &&  kubectl describe widget <name> + operator controller pod logs",
      "kubectl get crd -o wide  &&  systemctl status kube-controller-manager",
      "helm status widget  &&  crictl inspect widget",
      "kubectl auth can-i get widgets  &&  kubectl top pods"
    ],
    answer: 0,
    explain: "`kubectl explain` reveals the CRD's OpenAPI schema, while `kubectl describe <cr>` (`Status.Conditions`) and the Operator controller pod's logs reveal reconciliation errors."
  },
  {
    id: "q58",
    cert: "CKA",
    topic: "Troubleshooting",
    prompt: "`kubectl` returns `The connection to the server 10.0.0.10:6443 was refused` right after editing `kube-apiserver.yaml`. How do you diagnose why it won't start?",
    options: [
      "Run `kubectl logs kube-apiserver-controlplane -n kube-system --previous`",
      "Inspect `crictl ps -a`, `crictl logs <cid>`, and `journalctl -u kubelet -n 50` directly on the control-plane node",
      "Restart `coredns` and `kube-proxy` DaemonSet pods",
      "Run `kubeadm certs renew apiserver`"
    ],
    answer: 1,
    explain: "While `kube-apiserver` is down, `kubectl` cannot work. Use `crictl ps -a` / `crictl logs <cid>` and `journalctl -u kubelet` to read the exact startup flag or YAML error."
  },

  // ==================== CKS EXPANDED BANK (q59-q79 + q99-q105 = 32 CKS TOTAL incl. legacy) ====================
  {
    id: "q59",
    cert: "CKS",
    topic: "Minimize Microservice Vulnerabilities",
    prompt: "In an `EncryptionConfiguration` for etcd encryption at rest, what happens if `identity: {}` is listed FIRST under `providers:`?",
    options: [
      "Kubernetes encrypts writes with the second provider and ignores `identity`",
      "kube-apiserver refuses to boot with a validation error",
      "ALL newly written Secrets are stored in PLAINTEXT because Kubernetes encrypts writes using the FIRST provider",
      "Only Secrets in `kube-system` remain unencrypted"
    ],
    answer: 2,
    explain: "The FIRST provider encrypts all new writes; subsequent providers are only tried in order during reads. Always put your encryption provider (`kms`/`secretbox`/`aesgcm`) FIRST and `identity: {}` LAST."
  },
  {
    id: "q60",
    cert: "CKS",
    topic: "Minimize Microservice Vulnerabilities",
    prompt: "After enabling etcd `EncryptionConfiguration` on `kube-apiserver`, why are previously created Secrets still readable in plaintext inside etcd?",
    options: [
      "Secrets are only encrypted on write; you must rewrite existing Secrets with `kubectl get secrets -A -o json | kubectl replace -f -`",
      "`EncryptionConfiguration` requires restarting `etcd` with `--encrypt-existing=true`",
      "Secrets under 1 KiB bypass encryption",
      "`identity: {}` decrypts Secrets back into plaintext on read"
    ],
    answer: 0,
    explain: "Enabling encryption at rest does not retroactively encrypt existing keys in etcd — replacing all Secrets forces `kube-apiserver` to write them back encrypted."
  },
  {
    id: "q61",
    cert: "CKS",
    topic: "Monitoring & Runtime Security",
    prompt: "In a Kubernetes `AuditPolicy`, how are rules evaluated, and what level should be used for `secrets`?",
    options: [
      "Last matching rule wins; log secrets at `RequestResponse`",
      "Most verbose matching rule wins; log secrets at `Request`",
      "First matching rule wins (top-to-bottom); log secrets at `Metadata` so secret values are NOT leaked into audit logs",
      "Rules merge per stage; omit `ResponseComplete` for secrets"
    ],
    answer: 2,
    explain: "Audit rules short-circuit top-down (first match wins). Always log `secrets` at `Metadata` so logs record WHO accessed WHICH secret without dumping plaintext credentials."
  },
  {
    id: "q62",
    cert: "CKS",
    topic: "Supply Chain Security",
    prompt: "In an `ImagePolicyWebhook` `AdmissionConfiguration`, what does setting `defaultAllow: false` enforce?",
    options: [
      "Allows images from official Docker Hub repositories while blocking private ones",
      "Fail-closed (implicit deny): rejects Pod creation if the external image scanner backend is unreachable or errors",
      "Blocks any image lacking a `cosign` signature even if the webhook returns allowed",
      "Caches denied responses forever regardless of `denyTTL`"
    ],
    answer: 1,
    explain: "`defaultAllow: false` enforces fail-closed security so unverified images cannot slip into the cluster if the scanner backend goes down."
  },
  {
    id: "q63",
    cert: "CKS",
    topic: "Supply Chain Security",
    prompt: "Which command generates an SPDX JSON SBOM for `alpine:3.20` using Trivy (remembering Trivy web docs are NOT allowed in CKS)?",
    options: [
      "trivy sbom generate --spdx alpine:3.20",
      "trivy config --format spdx-json alpine:3.20",
      "trivy image --format spdx-json -o sbom.json alpine:3.20",
      "trivy fs --sbom spdx alpine:3.20"
    ],
    answer: 2,
    explain: "`trivy image --format spdx-json -o sbom.json <image>` creates an SPDX JSON SBOM (and `trivy sbom sbom.json` scans an existing SBOM). Always use `trivy image --help` in CKS if you forget a flag!"
  },
  {
    id: "q64",
    cert: "CKS",
    topic: "Monitoring & Runtime Security",
    prompt: "In modern Falco, how should you cleanly change the `output` and `priority` of an existing vendor rule without duplicating its condition?",
    options: [
      "Edit `/etc/falco/falco_rules.yaml` directly and reboot",
      "Add the rule name in `/etc/falco/falco_rules.local.yaml` with an `override: { output: replace, priority: replace }` block and validate with `falco -V`",
      "Pass `--override-output` to `systemctl edit falco`",
      "Create a ConfigMap named `falco-rules` in `kube-system`"
    ],
    answer: 1,
    explain: "Modern Falco supports `override:` (`replace` or `append`) in `/etc/falco/falco_rules.local.yaml`, and remember the systemd unit on modern hosts may be `falco-modern-bpf.service`!"
  },
  {
    id: "q65",
    cert: "CKS",
    topic: "System Hardening",
    prompt: "You loaded a custom AppArmor profile on the control-plane node, but your Pod scheduled on `worker-1` fails to start with AppArmor profile not found. Why?",
    options: [
      "AppArmor profiles are enforced by the host Linux kernel and must be loaded with `apparmor_parser -q` on EVERY worker node where the Pod can run",
      "AppArmor only applies when `hostPID: true` is set",
      "You must base64-encode the profile inside a ConfigMap first",
      "AppArmor profiles must live under `/var/lib/kubelet/seccomp/`"
    ],
    answer: 0,
    explain: "Kubernetes does not distribute AppArmor profiles automatically — each worker node's kernel must have the profile loaded via `apparmor_parser -q`."
  },
  {
    id: "q66",
    cert: "CKS",
    topic: "System Hardening",
    prompt: "When a Pod specifies `seccompProfile: { type: Localhost, localhostProfile: profiles/audit.json }`, where does `kubelet` look for that file on the worker node?",
    options: [
      "/etc/kubernetes/seccomp/profiles/audit.json",
      "/etc/apparmor.d/profiles/audit.json",
      "/var/lib/kubelet/seccomp/profiles/audit.json",
      "/run/containerd/seccomp/profiles/audit.json"
    ],
    answer: 2,
    explain: "`localhostProfile` is always resolved relative to `/var/lib/kubelet/seccomp/` on the worker node."
  },
  {
    id: "q67",
    cert: "CKS",
    topic: "Minimize Microservice Vulnerabilities",
    prompt: "How do you enforce the `restricted` Pod Security Standard on namespace `finance` using Pod Security Admission?",
    options: [
      "Create a `PodSecurityPolicy` named `restricted` in `finance`",
      "Annotate Deployments with `pod-security.kubernetes.io/enforce: restricted`",
      "Enable `--enable-admission-plugins=PodSecurityPolicy` on `kube-apiserver`",
      "Label namespace `finance` with `pod-security.kubernetes.io/enforce=restricted`"
    ],
    answer: 3,
    explain: "Pod Security Admission (PSA) is controlled by namespace labels (`enforce`, `audit`, `warn` set to `privileged`, `baseline`, or `restricted`)."
  },
  {
    id: "q68",
    cert: "CKS",
    topic: "Minimize Microservice Vulnerabilities",
    prompt: "Which commands verify Cilium transparent Pod-to-Pod encryption (from the Cilium CLI vs inside a Cilium agent pod), and which API version does Istio `PeerAuthentication` use?",
    options: [
      "CLI: `cilium encryption status`; Agent pod: `cilium-dbg encrypt status`; Istio: `security.istio.io/v1`",
      "CLI: `cilium encrypt status`; Agent pod: `cilium-agent tls status`; Istio: `security.istio.io/v1alpha1`",
      "CLI: `kubectl get ciliumencrypt`; Agent pod: `ipsec status`; Istio: `networking.istio.io/v1`",
      "CLI: `cilium status --mtls`; Agent pod: `wg show`; Istio: `auth.istio.io/v1`"
    ],
    answer: 0,
    explain: "The Cilium CLI command is `cilium encryption status`, while inside the agent pod it is `cilium-dbg encrypt status`. Istio `PeerAuthentication` uses GA `security.istio.io/v1`."
  },
  {
    id: "q69",
    cert: "CKS",
    topic: "Minimize Microservice Vulnerabilities",
    prompt: "Why assign an untrusted workload a `RuntimeClass` with `handler: runsc` (gVisor) or `kata`?",
    options: [
      "To enable host-network packet acceleration via eBPF",
      "To isolate container syscalls from the shared host Linux kernel via a user-space kernel or lightweight microVM",
      "To grant containers access to `/dev/kvm` for nested virtualization",
      "To automatically sign container images at pull time"
    ],
    answer: 1,
    explain: "Standard containers share the host Linux kernel directly. gVisor (`runsc`) and Kata Containers add a strong kernel isolation boundary against container-escape exploits."
  },
  {
    id: "q70",
    cert: "CKS",
    topic: "Cluster Setup",
    prompt: "A `kube-bench` node check reports FAIL on kubelet anonymous auth, authorization mode, and read-only port. Which `/var/lib/kubelet/config.yaml` settings fix this?",
    options: [
      "`authentication.anonymous.enabled: false`, `authorization.mode: Webhook`, `readOnlyPort: 0`",
      "`authentication.anonymous.enabled: false`, `authorization.mode: AlwaysAllow`, `readOnlyPort: 10255`",
      "`authentication.webhook.enabled: false`, `authorization.mode: RBAC`, `readOnlyPort: 10250`",
      "`protectKernelDefaults: false`, `readOnlyPort: 0`"
    ],
    answer: 0,
    explain: "Disabling anonymous auth, switching authorization from `AlwaysAllow` to `Webhook`, and setting `readOnlyPort: 0` (then restarting `kubelet`) locks down the kubelet API."
  },
  {
    id: "q71",
    cert: "CKS",
    topic: "Cluster Setup",
    prompt: "How do you prevent Pods in namespace `prod` from stealing node cloud IAM credentials via SSRF against the link-local metadata endpoint?",
    options: [
      "Set `automountServiceAccountToken: false` on the default ServiceAccount",
      "Apply an Egress NetworkPolicy with `ipBlock: { cidr: 0.0.0.0/0, except: [169.254.169.254/32] }`",
      "Set `hostNetwork: false` in Pod Security Admission `baseline`",
      "Block TCP port 6443 in an Ingress NetworkPolicy"
    ],
    answer: 1,
    explain: "Excluding `169.254.169.254/32` from allowed egress blocks SSRF calls to the cloud metadata service while keeping regular outbound traffic intact."
  },
  {
    id: "q72",
    cert: "CKS",
    topic: "Cluster Hardening",
    prompt: "Why set `automountServiceAccountToken: false` on ServiceAccounts or Pods that do not interact with the Kubernetes API?",
    options: [
      "It shrinks the container image size on worker nodes",
      "It stops `kube-apiserver` from writing Secrets to etcd",
      "It prevents a compromised container from reading `/var/run/secrets/kubernetes.io/serviceaccount/token` to pivot against the Kubernetes API",
      "It is required for `seccompProfile: RuntimeDefault`"
    ],
    answer: 2,
    explain: "Without a mounted JWT token, an attacker gaining RCE inside a workload has zero Kubernetes API credentials to enumerate or escalate privileges."
  },
  {
    id: "q73",
    cert: "CKS",
    topic: "Cluster Hardening",
    prompt: "What is the scope difference between binding a `ClusterRole` via a `RoleBinding` vs a `ClusterRoleBinding`?",
    options: [
      "A `RoleBinding` cannot reference a `ClusterRole`",
      "A `RoleBinding` grants cluster-wide read access but namespace-scoped write access",
      "A `ClusterRoleBinding` applies only to non-namespaced resources like Nodes",
      "A `RoleBinding` restricts the `ClusterRole`'s permissions strictly to that single namespace, whereas a `ClusterRoleBinding` grants them cluster-wide"
    ],
    answer: 3,
    explain: "Binding a reusable `ClusterRole` (like `view` or `edit`) inside a `RoleBinding` enforces least privilege confined strictly to that single namespace."
  },
  {
    id: "q74",
    cert: "CKS",
    topic: "Cluster Setup",
    prompt: "Before installing a downloaded Kubernetes binary such as `kubelet`, how do you verify its integrity against the official release hash?",
    options: [
      "Run `kubelet --verify-signature`",
      "Compare `sha512sum /usr/bin/kubelet` against the official published SHA512 checksum",
      "Inspect file ownership with `stat /usr/bin/kubelet`",
      "Run `trivy fs /usr/bin/kubelet`"
    ],
    answer: 1,
    explain: "Comparing `sha512sum` against the official published Kubernetes release checksum detects any tampering in transit or storage."
  },
  {
    id: "q75",
    cert: "CKS",
    topic: "Minimize Microservice Vulnerabilities",
    prompt: "Which native Kubernetes admission mechanism enforces custom CEL policy rules (such as an image registry allowlist) directly inside `kube-apiserver` without external webhooks?",
    options: [
      "PodSecurityPolicy",
      "ImagePolicyWebhook",
      "ValidatingAdmissionPolicy + ValidatingAdmissionPolicyBinding",
      "CiliumClusterwideNetworkPolicy"
    ],
    answer: 2,
    explain: "`ValidatingAdmissionPolicy` evaluates CEL expressions in-process inside `kube-apiserver` during Validating Admission with zero external webhook overhead."
  },
  {
    id: "q76",
    cert: "CKS",
    topic: "Cluster Setup",
    prompt: "Which command creates the proper `kubernetes.io/tls` Secret for Ingress HTTPS termination, and how do you test SNI + TLS without editing `/etc/hosts`?",
    options: [
      "`kubectl create secret tls web-tls --cert=tls.crt --key=tls.key`  &&  `curl -kv --resolve app.local:443:<ING_IP> https://app.local/`",
      "`kubectl create secret generic web-tls --from-file=tls.crt`  &&  `curl -k https://<ING_IP>/`",
      "`kubectl create configmap web-tls --from-file=tls.crt`  &&  `openssl s_client <ING_IP>:80`",
      "`kubectl create tls web-tls`  &&  `wget http://app.local`"
    ],
    answer: 0,
    explain: "`kubectl create secret tls` creates the required `kubernetes.io/tls` type (`tls.crt` + `tls.key`), and `curl -kv --resolve host:443:<ip> https://host/` tests exact SNI + Host routing cleanly."
  },
  {
    id: "q77",
    cert: "CKS",
    topic: "Supply Chain Security",
    prompt: "Why are multi-stage builds paired with distroless final images recommended for CKS hardening?",
    options: [
      "They automatically enable AppArmor enforcement on the node",
      "They exclude build compilers, package managers (`apt`/`apk`), and shells (`/bin/sh`), shrinking CVE surface and post-exploitation tooling",
      "They encrypt all environment variables inside etcd",
      "They bypass the need for `ImagePolicyWebhook`"
    ],
    answer: 1,
    explain: "Multi-stage builds keep SDKs/compilers out of the runtime image, and distroless bases strip shells and OS packages to minimize attack surface and CVEs."
  },
  {
    id: "q78",
    cert: "CKS",
    topic: "Cluster Hardening",
    prompt: "What is the exact architectural difference between the `Node` authorizer (`--authorization-mode=Node,RBAC`) and the `NodeRestriction` admission plugin (`--enable-admission-plugins=NodeRestriction`)?",
    options: [
      "They are aliases for the same RBAC ClusterRole",
      "`Node` (AuthZ stage) grants kubelets access to read/write resources needed for their scheduled pods; `NodeRestriction` (Validating Admission stage) limits a kubelet to modifying ONLY its own Node and Pod objects",
      "`NodeRestriction` authenticates kubelet TLS certs; `Node` enforces Pod Security Standards",
      "`Node` blocks anonymous HTTP requests; `NodeRestriction` enforces NetworkPolicies"
    ],
    answer: 1,
    explain: "`Node` is an **authorizer** while `NodeRestriction` is a **validating admission controller** that stops a compromised kubelet from modifying other nodes or setting restricted `node-restriction.kubernetes.io/` labels."
  },
  {
    id: "q79",
    cert: "CKS",
    topic: "Monitoring & Runtime Security",
    prompt: "You enforce `readOnlyRootFilesystem: true` for container immutability, but the app crashes writing session scratch files to `/tmp`. Best secure fix?",
    options: [
      "Set `readOnlyRootFilesystem: false` and rely on AppArmor",
      "Mount the host's `/tmp` directory via `hostPath`",
      "Keep `readOnlyRootFilesystem: true` and mount a writable `emptyDir` volume specifically at `/tmp`",
      "Grant `CAP_DAC_OVERRIDE` in container capabilities"
    ],
    answer: 2,
    explain: "Mounting an `emptyDir` (optionally with `sizeLimit`) at `/tmp` preserves an immutable root filesystem against binary tampering while giving the app isolated scratch space."
  },

  // ==================== NEW LFCS QUESTIONS (q80-q90 -> 36 LFCS TOTAL) ====================
  {
    id: "q80",
    cert: "LFCS",
    topic: "Linux Networking",
    prompt: "CRITICAL LFCS EXAM RULE: Which incoming TCP ports must you NEVER block (or redirect) when configuring `ufw`, `firewalld`, `nftables`, or `iptables` on an LFCS exam host?",
    options: [
      "8080/tcp, 4505/tcp, and 4506/tcp",
      "53/tcp, 123/tcp, and 6443/tcp",
      "80/tcp, 443/tcp, and 3306/tcp",
      "21/tcp, 25/tcp, and 110/tcp"
    ],
    answer: 0,
    explain: "Official LFCS instructions explicitly warn never to block incoming `8080/tcp`, `4505/tcp`, or `4506/tcp` — including in the distribution's default firewall config files. They don't say why, but 4505/4506 are SaltStack's default ports, so the exam harness likely depends on them."
  },
  {
    id: "q81",
    cert: "LFCS",
    topic: "Linux Operations",
    prompt: "After resetting the root password via GRUB (`rd.break` → `mount -o remount,rw /sysroot` → `chroot /sysroot` → `passwd root`) on an SELinux-enforcing host, what critical final step prevents login lockouts on reboot?",
    options: [
      "Run `restorecon /etc/passwd` inside chroot",
      "Run `touch /.autorelabel` before exiting chroot so SELinux relabels `/etc/shadow` on next boot",
      "Delete `/etc/selinux/config`",
      "Run `systemctl restart sshd`"
    ],
    answer: 1,
    explain: "Modifying `/etc/shadow` inside `rd.break` without SELinux policy loaded strips its `shadow_t` label; `touch /.autorelabel` forces an automatic relabel at next boot."
  },
  {
    id: "q82",
    cert: "LFCS",
    topic: "Linux Storage",
    prompt: "What is the mandatory prerequisite before running `e2fsck -f` or `xfs_repair` to repair a corrupted data partition?",
    options: [
      "Remount the partition read-write with `mount -o remount,rw`",
      "Run `lvextend -r` first",
      "Unmount the filesystem first (`umount`) — never repair a mounted read-write filesystem",
      "Clear `/etc/fstab` temporarily"
    ],
    answer: 2,
    explain: "Running `e2fsck` or `xfs_repair` on a mounted read-write filesystem risks severe metadata corruption. Always `umount` first (or use rescue/emergency mode for `/`)."
  },
  {
    id: "q83",
    cert: "LFCS",
    topic: "Linux Operations",
    prompt: "Which command pair identifies which installed package owns `/usr/sbin/sshd` on Debian/Ubuntu vs RHEL/Rocky?",
    options: [
      "Ubuntu: `apt search /usr/sbin/sshd` · RHEL: `dnf provides-local`",
      "Ubuntu: `dpkg -L /usr/sbin/sshd` · RHEL: `rpm -ql /usr/sbin/sshd`",
      "Ubuntu: `apt-cache owner /usr/sbin/sshd` · RHEL: `yum owner /usr/sbin/sshd`",
      "Ubuntu: `dpkg -S /usr/sbin/sshd` · RHEL: `rpm -qf /usr/sbin/sshd`"
    ],
    answer: 3,
    explain: "`dpkg -S <path>` (Debian/Ubuntu) and `rpm -qf <path>` (RHEL/Rocky) map an installed file back to its owning package (`-L` / `-ql` list files belonging to a package name)."
  },
  {
    id: "q84",
    cert: "LFCS",
    topic: "Linux Operations",
    prompt: "Why append `:Z` to a container bind mount (`podman run -v /srv/www:/usr/share/nginx/html:ro,Z ...`) on an SELinux-enforcing host?",
    options: [
      "It compresses files transferred over the mount",
      "It mounts the directory as an in-memory `tmpfs`",
      "It relabels the host directory with a private container SELinux context so the container is not blocked by AVC denials",
      "It forces the container to run as UID 0"
    ],
    answer: 2,
    explain: "Without `:Z` (private) or `:z` (shared), SELinux often denies container processes (`container_t`) from reading host directories carrying default labels."
  },
  {
    id: "q85",
    cert: "LFCS",
    topic: "Linux Operations",
    prompt: "In `libvirt`/`virsh`, why pass `--config` to `virsh setmem vm1 2G --config --live`?",
    options: [
      "`--config` persists the memory change to the VM's XML definition across reboots (while `--live` applies it immediately)",
      "`--config` restarts the VM automatically",
      "`--config` enables autostart on host boot",
      "`--config` converts the disk image from raw to qcow2"
    ],
    answer: 0,
    explain: "Modifying a running VM with `--live` alone reverts on the next VM shutdown/start unless `--config` also updates the persistent domain XML."
  },
  {
    id: "q86",
    cert: "LFCS",
    topic: "Linux Operations",
    prompt: "You raised `nofile` in `/etc/security/limits.conf` for user `nginx`, yet the `nginx.service` daemon started by systemd still hits the old open-file limit. Why?",
    options: [
      "`limits.conf` only applies to root",
      "`systemd` services ignore `/etc/security/limits.conf`; you must set `LimitNOFILE=` inside a `systemctl edit nginx.service` drop-in",
      "You forgot to run `ulimit -a` as root",
      "`limits.conf` requires a kernel module reload"
    ],
    answer: 1,
    explain: "`/etc/security/limits.conf` is applied by `pam_limits` for login sessions, NOT systemd services. Use `LimitNOFILE=`, `MemoryMax=`, and `CPUQuota=` in systemd unit drop-ins."
  },
  {
    id: "q87",
    cert: "LFCS",
    topic: "Linux Operations",
    prompt: "What advantage does `Persistent=true` inside a `systemd` `.timer` unit provide over standard `crontab`?",
    options: [
      "It persists the timer even if the unit file is deleted",
      "It automatically runs any missed scheduled execution immediately after the host recovers from downtime",
      "It lets non-root users run jobs as root",
      "It replaces `atd` for one-shot commands"
    ],
    answer: 1,
    explain: "With `Persistent=true`, systemd records the last trigger timestamp on disk and immediately executes a missed run when the system boots back up."
  },
  {
    id: "q88",
    cert: "LFCS",
    topic: "Linux Networking",
    prompt: "You added `nftables` MASQUERADE NAT rules on a Linux router, but clients behind the router still cannot reach the internet. Which kernel parameter and persistence step are most commonly missed?",
    options: [
      "`net.ipv4.ip_forward = 1` in `/etc/sysctl.d/*.conf` (`sysctl --system`) AND persisting the NAT table in `/etc/nftables.conf` with `nftables.service` enabled",
      "`vm.swappiness = 0` AND `systemctl restart chronyd`",
      "`net.ipv4.conf.all.rp_filter = 1` AND `modprobe xfs`",
      "`fs.file-max = 65535` AND `exportfs -rav`"
    ],
    answer: 0,
    explain: "Without `net.ipv4.ip_forward = 1`, the Linux kernel drops forwarded packets between interfaces even when NAT rules are right. Persist only your own table (`nft list table ip nat`) into `/etc/nftables.conf` — a full `nft list ruleset` dump would also capture ufw/firewalld/Docker tables."
  },
  {
    id: "q89",
    cert: "LFCS",
    topic: "Linux Storage",
    prompt: "After adding a new directory share to `/etc/exports` on an NFS server, which command activates the export without restarting the entire NFS service?",
    options: ["mount -a -t nfs", "showmount --reload", "exportfs -rav", "systemctl reload autofs"],
    answer: 2,
    explain: "`exportfs -rav` re-exports all directories listed in `/etc/exports` (`-r` re-export, `-a` all, `-v` verbose), which you can confirm with `showmount -e localhost`."
  },
  {
    id: "q90",
    cert: "LFCS",
    topic: "Linux Essential Commands",
    prompt: "In Git, which command sequence creates a new branch `hotfix`, commits staged changes, and merges `hotfix` back into `main`?",
    options: [
      "`git branch -d hotfix && git push main`",
      "`git checkout -b hotfix && git commit -m 'fix' && git checkout main && git merge hotfix`",
      "`git init hotfix && git add . && git rebase --delete`",
      "`git clone hotfix main && git commit -a`"
    ],
    answer: 1,
    explain: "`git checkout -b hotfix` (or `git switch -c hotfix`) creates and switches to the branch; switching back to `main` and running `git merge hotfix` integrates the commit."
  },

  // ==================== NEW CKA QUESTIONS (q91-q98 -> 37 CKA TOTAL, HEAVY TROUBLESHOOTING!) ====================
  {
    id: "q91",
    cert: "CKA",
    topic: "Cluster Architecture",
    prompt: "In modern Linux Foundation CKA/CKS/LFCS exams, what is the required terminal host workflow between tasks?",
    options: [
      "Stay on `base` for all tasks and switch clusters with `ssh` between worker nodes directly",
      "Reboot `base` whenever a task environment slows down",
      "From `base`, run the task infobox's `ssh <host>`, solve the task, and run `exit` back to `base` before the next task (never reboot `base` or SSH host-to-host)",
      "Run `alias k=kubectl` on `base` once — it automatically syncs `.vimrc` and `$do` to every task host"
    ],
    answer: 2,
    explain: "Each exam task runs on its own host accessed via `ssh <host>` from `base`. Always `exit` back to `base` between tasks; `k` + completion are preconfigured on every host, while custom `$do`/`.vimrc` edits do not carry across hosts."
  },
  {
    id: "q92",
    cert: "CKA",
    topic: "Cluster Architecture",
    prompt: "What happens if you run `kubectl create job calc --image=busybox -- sh -c 'echo hi' --dry-run=client -o yaml > job.yaml`?",
    options: [
      "It writes clean Job YAML into `job.yaml` without creating the Job",
      "Everything after `--` is passed to the container command, so `kubectl` ACTUALLY CREATES the Job and writes `job.batch/calc created` into `job.yaml`!",
      "`kubectl` rejects the command with an unknown flag error",
      "It runs the container locally via `containerd`"
    ],
    answer: 1,
    explain: "Always place `$do` (`--dry-run=client -o yaml`) BEFORE `--` (`kubectl create job calc --image=busybox $do -- sh -c 'echo hi' > job.yaml`)!"
  },
  {
    id: "q93",
    cert: "CKA",
    topic: "Troubleshooting",
    prompt: "After bootstrapping a node with `kubeadm init`, all control-plane static pods repeatedly crash-loop with cgroup errors in `journalctl -u kubelet`. What node-prep setting in `/etc/containerd/config.toml` is almost certainly wrong?",
    options: [
      "`SystemdCgroup = false` instead of `SystemdCgroup = true` (cgroup driver mismatch with `kubelet`)",
      "`sandbox_image` points to `busybox`",
      "`net.ipv4.ip_forward` is set to `1`",
      "`overlay` module is loaded"
    ],
    answer: 0,
    explain: "`kubelet` uses the `systemd` cgroup driver on modern Linux; leaving `SystemdCgroup = false` in `containerd` causes two cgroup managers to conflict and crash static pods."
  },
  {
    id: "q94",
    cert: "CKA",
    topic: "Troubleshooting",
    prompt: "You just ran `kubeadm init` cleanly on a fresh node, yet `kubectl get nodes` shows `NotReady` and `coredns` pods stay `Pending`. Why?",
    options: [
      "`kube-scheduler` is disabled on single-node clusters",
      "No CNI network plugin (Calico, Cilium, Flannel) has been installed yet",
      "`metrics-server` must be installed before nodes turn Ready",
      "Swap must be re-enabled after `kubeadm init`"
    ],
    answer: 1,
    explain: "Nodes remain `NotReady` (`NetworkPluginNotReady`) and CoreDNS stays `Pending` after `kubeadm init` until a CNI plugin drops its config into `/etc/cni/net.d/`."
  },
  {
    id: "q95",
    cert: "CKA",
    topic: "Troubleshooting",
    prompt: "A Service `web` has populated Endpoints (`10.244.1.8:8080`), pods are `1/1 Running`, and no NetworkPolicies exist — yet `curl http://web:80` returns `Connection refused`. Most likely bug?",
    options: [
      "CoreDNS is down",
      "The container listens on port `80` inside the pod while the Service sets `targetPort: 8080` (port/targetPort mismatch)",
      "The Service is `ClusterIP` instead of `LoadBalancer`",
      "The Deployment has only 1 replica"
    ],
    answer: 1,
    explain: "Populated endpoints + immediate `Connection refused` (not timeout!) means traffic reached the Pod IP, but nothing is listening on the Service's `targetPort`."
  },
  {
    id: "q96",
    cert: "CKA",
    topic: "Troubleshooting",
    prompt: "During a minor-version `kubeadm` upgrade from `v1.36` to `v1.37`, `apt-cache madison kubeadm` only lists `1.36.x` packages. What step did you miss?",
    options: [
      "Running `kubeadm upgrade plan` before `apt-get update`",
      "Updating the minor version URL (`/v1.36/` → `/v1.37/`) in `/etc/apt/sources.list.d/kubernetes.list` and running `apt-get update`",
      "Uncordoning the control-plane node first",
      "Deleting `/etc/kubernetes/admin.conf`"
    ],
    answer: 1,
    explain: "`pkgs.k8s.io` hosts each Kubernetes minor release in its own versioned repository path — you must update `/v1.36/` to `/v1.37/` before running `apt-get update`."
  },
  {
    id: "q97",
    cert: "CKA",
    topic: "Cluster Architecture",
    prompt: "When creating a `CertificateSigningRequest` (CSR) to onboard a human user `jane` for `kubectl` access, which `signerName` and `usages` are required?",
    options: [
      "`signerName: kubernetes.io/kubelet-serving` and `usages: [\"server auth\"]`",
      "`signerName: kubernetes.io/kube-apiserver-client` and `usages: [\"client auth\"]`",
      "`signerName: kubernetes.io/legacy-unknown` and `usages: [\"code signing\"]`",
      "`signerName: cert-manager.io/issuer` and `usages: [\"any\"]`"
    ],
    answer: 1,
    explain: "User client certificates require `signerName: kubernetes.io/kube-apiserver-client`, `usages: [\"client auth\"]`, single-line `base64 -w 0` request data, and `kubectl certificate approve`."
  },
  {
    id: "q98",
    cert: "CKA",
    topic: "Cluster Architecture",
    prompt: "In a 3-node vs 2-node HA `etcd` control plane, why is a 2-node etcd cluster strictly WORSE for availability than a 1-node cluster?",
    options: [
      "2-node etcd uses double the TLS certificates",
      "Raft quorum is `floor(N/2) + 1`: for N=2 quorum is 2 (0 fault tolerance — losing EITHER node breaks the cluster!), while N=3 has quorum 2 (survives 1 node failure)",
      "etcd does not support even port numbers",
      "kubeadm forbids `--control-plane-endpoint` on 2 nodes"
    ],
    answer: 1,
    explain: "Raft consensus requires a strict majority (`floor(N/2)+1`). Always run odd numbers of etcd members (3 tolerates 1 failure; 5 tolerates 2)."
  },

  // ==================== NEW CKS QUESTIONS (q99-q105 -> 32 CKS TOTAL) ====================
  {
    id: "q99",
    cert: "CKS",
    topic: "Cluster Setup",
    prompt: "What happens on a standard `kubeadm` cluster if you set `--anonymous-auth=false` on `kube-apiserver` without updating its `livenessProbe`/`readinessProbe`?",
    options: [
      "Nothing — kubelet probes always bypass API authentication",
      "`kubelet`'s unauthenticated `/livez` and `/readyz` HTTP probes receive `401 Unauthorized`, causing `kubelet` to kill and restart `kube-apiserver` repeatedly",
      "Only worker nodes lose connectivity while the control plane stays healthy",
      "`etcd` stops accepting writes"
    ],
    answer: 1,
    explain: "Classic `kubeadm` CKS trap! Unlike `kubelet` (where `authentication.anonymous.enabled: false` is always safe), `kube-apiserver`'s static pod probes hit `/livez` and `/readyz` unauthenticated by default. Modern fix (stable since v1.34): an `AuthenticationConfiguration` allowing anonymous requests only for `/livez`, `/readyz` and `/healthz`."
  },
  {
    id: "q100",
    cert: "CKS",
    topic: "System Hardening",
    prompt: "Your hardened Pod has BOTH `readOnlyRootFilesystem: true` AND a Localhost AppArmor profile `deny-write`. Why is `kubectl exec <pod> -- touch /tmp/x` an INVALID test of AppArmor, and what IS the real proof?",
    options: [
      "`touch /tmp/x` fails from `readOnlyRootFilesystem` even if AppArmor is broken; prove AppArmor is active by verifying `cat /proc/1/attr/current` outputs `deny-write (enforce)`",
      "`touch` is exempt from AppArmor; only `dd` triggers AppArmor",
      "Check `kubectl get pod -o wide` for the `APPARMOR` column",
      "Check `dmesg` inside the container"
    ],
    answer: 0,
    explain: "Reading `/proc/1/attr/current` asks the kernel directly for PID 1's active AppArmor profile (`deny-write (enforce)`), and testing writes on a writable `emptyDir` confirms denial independently of `readOnlyRootFilesystem`."
  },
  {
    id: "q101",
    cert: "CKS",
    topic: "Minimize Microservice Vulnerabilities",
    prompt: "Why do Kubernetes docs mark `aescbc` as NOT recommended for new etcd `EncryptionConfiguration` setups, and which providers are preferred?",
    options: [
      "`aescbc` only supports 16-byte keys; prefer `identity`",
      "`aescbc` is vulnerable to padding oracle attacks; prefer `kms` (v2) or `secretbox` (`aesgcm` only with automated key rotation)",
      "`aescbc` cannot encrypt Secrets larger than 64 KiB; prefer `base64`",
      "`aescbc` was removed in Kubernetes v1.30"
    ],
    answer: 1,
    explain: "Kubernetes documentation calls `aescbc` weak and ranks `kms` v2 (external envelope encryption) strongest, with `secretbox` the strongest static local key. `aesgcm` is not recommended unless an automated key rotation scheme is in place (keys must rotate every 200,000 writes)."
  },
  {
    id: "q102",
    cert: "CKS",
    topic: "Cluster Setup",
    prompt: "In a `CiliumNetworkPolicy` (`cilium.io/v2`), how do you restrict L7 HTTP ingress on TCP port `8080` to `GET /health` from `app=web` pods in namespace `frontend`?",
    options: [
      "Use `fromEndpoints` with `matchLabels: { app: web, io.kubernetes.pod.namespace: frontend }` and `toPorts` with string `port: \"8080\"` + `rules.http: [{ method: GET, path: /health }]`",
      "Use standard `NetworkPolicy` with an annotation `cilium.io/http-path: /health`",
      "Use `ipBlock` with integer `port: 8080` and `l7Rules`",
      "Cilium only enforces L3/L4 policies and requires Istio for HTTP paths"
    ],
    answer: 0,
    explain: "`CiliumNetworkPolicy` natively enforces L7 HTTP/DNS rules via eBPF + Envoy (`port` is a string like `\"8080\"`, and cross-namespace matching uses `io.kubernetes.pod.namespace`)."
  },
  {
    id: "q103",
    cert: "CKS",
    topic: "Cluster Hardening",
    prompt: "What is the modern, security-hardened way to obtain a short-lived JWT for ServiceAccount `ci-bot` in namespace `deploy` instead of creating a static Secret token?",
    options: [
      "kubectl get sa ci-bot -n deploy -o jsonpath='{.secrets[0].name}'",
      "kubectl create secret generic ci-token --type=kubernetes.io/service-account-token",
      "kubectl create token ci-bot -n deploy --duration=10m",
      "kubeadm token create --serviceaccount=deploy:ci-bot"
    ],
    answer: 2,
    explain: "`kubectl create token` calls the TokenRequest API to mint a short-lived, audience-bound JWT rather than an infinite-lifetime Secret stored in etcd."
  },
  {
    id: "q104",
    cert: "CKS",
    topic: "Supply Chain Security",
    prompt: "Which two commands generate an SPDX SBOM with the Kubernetes SIG `bom` CLI (docs allowed in CKS!) and verify a `cosign`-signed container image?",
    options: [
      "`bom generate --image <img > --output sbom.spdx`  &&  `cosign verify --key cosign.pub <img@sha256:...>`",
      "`bom scan <img >`  &&  `cosign check-cert <img >`",
      "`kubectl bom <img >`  &&  `trivy cosign <img >`",
      "`spdx-gen <img >`  &&  `openssl cosign <img >`"
    ],
    answer: 0,
    explain: "`bom generate --image ...` creates an SPDX SBOM (and `kubernetes-sigs.github.io/bom/cli-reference/` is allowed in CKS), while `cosign verify --key cosign.pub <image@sha256:...>` cryptographically verifies the image signature."
  },
  {
    id: "q105",
    cert: "CKS",
    topic: "Monitoring & Runtime Security",
    prompt: "On a CKS exam node, `systemctl status falco` reports `Unit falco.service could not be found`, yet Falco alerts are still firing. What should you check?",
    options: [
      "Falco runs strictly inside `kube-apiserver`",
      "Run `systemctl list-units '*falco*'` — modern Falco installations frequently run under `falco-modern-bpf.service` (or as a DaemonSet pod)",
      "Falco has been renamed to `apparmor-bpf.service`",
      "Falco only starts when `audit.log` is enabled"
    ],
    answer: 1,
    explain: "Modern Falco packages use eBPF driver-specific systemd units like `falco-modern-bpf.service` (or run as a DaemonSet). Always check `systemctl list-units '*falco*'` before restarting or reading journal logs!"
  }
];
