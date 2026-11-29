window.EXAM_DATA = window.EXAM_DATA || {};

window.EXAM_DATA.weeks = [
  {
    id: "w1",
    cert: "LFCS",
    title: "Week 1: Linux Core, Permissions, Processes & systemd",
    goal: "Master Linux filesystem anatomy, ACLs, process control, systemd units, and SSH hardening.",
    open: true,
    tasks: [
      {
        id: "w1d1",
        cert: "LFCS",
        domain: "Essential Commands",
        title: "Mon: Disk space, inodes, and text pipelines",
        detail: "Practice df -hT, df -i, du -xhd1, find with -exec, plus grep/sed/awk redirection pipelines.",
        commands: "df -hT; df -i; du -xhd1 /var | sort -h; find /var/log -xdev -type f -size +10M; lsof +L1",
        context: "A filesystem can return 'No space left on device' even at 20% disk usage if inodes are exhausted (millions of tiny files) OR if a deleted large file is still held open by a running daemon (visible via `lsof +L1`).",
        verify: "Identify and reclaim both an inode leak and a deleted-but-open file without rebooting."
      },
      {
        id: "w1d2",
        cert: "LFCS",
        domain: "Users and Groups",
        title: "Tue: Users, groups, special bits, sudoers & POSIX ACLs",
        detail: "Manage accounts (useradd/usermod/chage), SUID/SGID/Sticky bits, visudo drop-ins, /etc/security/limits.conf, and setfacl/getfacl.",
        commands: "useradd -m -s /bin/bash -G dev alice; chage -M 90 alice; chmod 2770 /shared; setfacl -m u:bob:rx /shared; visudo -f /etc/sudoers.d/alice",
        context: "SGID (2xxx) on a directory forces newly created files inside to inherit the directory's group; Sticky bit (1xxx, like /tmp) stops users from deleting others' files. POSIX ACLs grant fine-grained per-user access beyond standard rwx.",
        verify: "Create a shared team folder with SGID + default ACLs and verify a restricted sudo rule via `sudo -l -U alice`."
      },
      {
        id: "w1d3",
        cert: "LFCS",
        domain: "Operations Deployment",
        title: "Wed: Processes, signals, scheduling (cron/at/timers) & sysctl",
        detail: "Control processes (ps, kill -TERM/-HUP/-KILL, nice/renice), schedule cron/at jobs, and persist kernel params with sysctl.",
        commands: "ps aux --sort=-%cpu; renice -n 10 -p <pid>; crontab -e; sysctl -w net.ipv4.ip_forward=1; sysctl --system",
        context: "Runtime changes via `sysctl -w` vanish on reboot unless written to `/etc/sysctl.d/99-custom.conf`. Signals matter: SIGTERM (15) lets apps flush state gracefully, SIGHUP (1) reloads configs, SIGKILL (9) terminates immediately.",
        verify: "Persist `net.ipv4.ip_forward=1` across reboot and schedule a recurring cron job writing to `/var/log/heartbeat.log`."
      },
      {
        id: "w1d4",
        cert: "LFCS",
        domain: "Operations Deployment",
        title: "Thu: systemd units, custom services, drop-ins & journald",
        detail: "Write a custom unit in /etc/systemd/system/, configure drop-in overrides (systemctl edit), targets, and persistent journald.",
        commands: "systemctl --failed; systemctl cat <unit>; systemctl edit <unit>; systemctl daemon-reload; journalctl -u <unit> --since '10 min ago'",
        context: "Never edit vendor units in `/usr/lib/systemd/system/` directly — package updates overwrite them. Always create drop-in overrides in `/etc/systemd/system/<unit>.d/override.conf` and run `systemctl daemon-reload`.",
        verify: "Build a custom systemd service with `Restart=on-failure`, verify auto-restart after `kill -9`, and persist journal logs."
      },
      {
        id: "w1d5",
        cert: "LFCS",
        domain: "Networking",
        title: "Fri: SSH hardening, OpenSSL certs, Git & MAC (SELinux/AppArmor)",
        detail: "Harden sshd_config (keys, PermitRootLogin no), generate self-signed certs with openssl, practice Git basics, and inspect SELinux/AppArmor.",
        commands: "sshd -t; openssl req -x509 -newkey rsa:2048 -nodes -keyout app.key -out app.crt -days 365; getenforce; restorecon -Rv /var/www; aa-status",
        context: "SELinux labels every file and process with a security context (user:role:type:level). Moving a file (`mv`) preserves its old label (often breaking httpd/nginx), whereas `cp` inherits the destination directory's context.",
        verify: "Validate sshd config without lockout, inspect an x509 certificate's expiry/SANs, and fix a broken SELinux/AppArmor denial."
      },
      {
        id: "w1s",
        cert: "LFCS",
        domain: "Operations Deployment",
        title: "Sat: Comprehensive Linux triage lab #1",
        detail: "Chain scenario: full /var disk + broken systemd service + wrong permissions/ACLs + SSH config error.",
        commands: "df -h; df -i; systemctl --failed; journalctl -xeu <svc>; sshd -T",
        context: "Real LFCS tasks test compound failures: a failing daemon may actually be caused by a full partition or a missing directory permission.",
        verify: "Recover all 4 subsystems and prove cleanliness with `systemctl --failed` returning 0 units."
      },
      {
        id: "w1u",
        cert: "LFCS",
        domain: "Essential Commands",
        title: "Sun: Timed mini mock #1 (LFCS Core)",
        detail: "45–60 minute timed LFCS drill covering users/ACLs, systemd, cron, sysctl, and disk triage; log misses.",
        commands: "Timed terminal sprint + Mistake Log update",
        context: "Speed on `man -k`, `systemctl`, and `find` prevents time crunch on both LFCS and CKA/CKS node troubleshooting.",
        verify: "Complete all Week 1 hands-on drills cleanly within target time."
      }
    ]
  },
  {
    id: "w2",
    cert: "LFCS",
    title: "Week 2: Linux Storage (LVM/NFS/Swap), Networking & Firewalls",
    goal: "Master LVM online resizing, persistent mounts, firewalls/NAT, DNS, NTP, and container/VM basics.",
    open: false,
    tasks: [
      {
        id: "w2d1",
        cert: "LFCS",
        domain: "Networking",
        title: "Mon: Interfaces, IPv4/IPv6, static routes, bridges & bonding",
        detail: "Configure persistent IPs and static routes with ip/nmcli/netplan; inspect routing tables and link state.",
        commands: "ip -br addr; ip route add 10.20.0.0/24 via 192.168.1.1; nmcli con show; ip link show",
        context: "`ip addr add` and `ip route add` are ephemeral and lost on reboot. LFCS expects persistence via NetworkManager (`nmcli`) on RHEL/Rocky or Netplan (`/etc/netplan/*.yaml`) on Ubuntu.",
        verify: "Add a persistent secondary IP and static route, reload the connection, and verify with `ip route get`."
      },
      {
        id: "w2d2",
        cert: "LFCS",
        domain: "Networking",
        title: "Tue: Firewalls (nftables/iptables/ufw/firewalld), NAT & reverse proxy",
        detail: "Open/block ports, configure port redirection/masquerading, and set up a basic nginx reverse proxy.",
        commands: "ss -tulpn; ufw allow 443/tcp; firewall-cmd --permanent --add-port=8080/tcp --reload; iptables -t nat -L -n -v; nginx -t",
        context: "Always verify which firewall frontend owns the host (`ufw`, `firewalld`, or raw `nftables`). Opening a port in firewalld without `--permanent` disappears after reboot; adding `--permanent` without `--reload` doesn't apply immediately!",
        verify: "Redirect incoming TCP port 8080 to local 80 and prove persistence with firewall reload + `curl`."
      },
      {
        id: "w2d3",
        cert: "LFCS",
        domain: "Networking",
        title: "Wed: DNS resolution & time sync (chrony/NTP)",
        detail: "Trace resolution order (/etc/nsswitch.conf, /etc/hosts, /etc/resolv.conf, systemd-resolved) and verify chrony sync.",
        commands: "getent hosts <name>; dig +short @8.8.8.8 kubernetes.io; resolvectl status; chronyc sources -v; timedatectl",
        context: "Linux checks `/etc/nsswitch.conf` (`hosts: files dns`) first. `dig` queries DNS directly and bypasses `/etc/hosts`, whereas `getent hosts` follows the real OS resolution order!",
        verify: "Diagnose a misconfigured `/etc/hosts` vs DNS failure and confirm NTP synchronization with `chronyc tracking`."
      },
      {
        id: "w2d4",
        cert: "LFCS",
        domain: "Storage",
        title: "Thu: Partitions, LVM (PV/VG/LV), swap & persistent /etc/fstab",
        detail: "Create GPT partitions, build LVM volumes, extend online with lvextend -r, configure swap, and mount by UUID.",
        commands: "lsblk -f; pvcreate /dev/sdb1; vgcreate vg_data /dev/sdb1; lvcreate -L 2G -n lv_app vg_data; lvextend -r -L +1G /dev/vg_data/lv_app; mkswap; swapon -s; mount -a",
        context: "XFS filesystems can be grown online (`xfs_growfs`) but CANNOT be shrunk; ext4 can be shrunk offline after `e2fsck -f`. Always mount by `UUID=` in `/etc/fstab` because `/dev/sdX` letters can shift across reboots.",
        verify: "Create and extend an LVM volume + add a 512MB swapfile, validate with `findmnt --verify && mount -a`."
      },
      {
        id: "w2d5",
        cert: "LFCS",
        domain: "Storage",
        title: "Fri: NFS exports, archives (tar/rsync), packages & containers/VMs",
        detail: "Export/mount NFS shares, verify tar/rsync incremental backups, manage apt/dnf repos, and run podman/virsh basics.",
        commands: "exportfs -rav; showmount -e localhost; tar -czpf backup.tar.gz /etc; rsync -avz --delete src/ dst/; podman ps; virsh list --all",
        context: "In `rsync`, a trailing slash on the source (`src/` vs `src`) changes whether the directory contents or the directory itself are copied. In `tar`, preserve permissions (`-p`) when backing up system configs.",
        verify: "Mount an NFS share via `/etc/fstab` with `_netdev`, run a `tar` archive & verify extraction, and inspect a container."
      },
      {
        id: "w2s",
        cert: "LFCS",
        domain: "Storage",
        title: "Sat: Comprehensive Linux triage lab #2",
        detail: "Compound scenario: broken fstab mount + LVM out of space + blocked firewall port + broken DNS.",
        commands: "lsblk; vgs; lvs; ss -tulpn; ip route; chronyc sources",
        context: "Simulates real LFCS exam pacing where storage and networking failures overlap.",
        verify: "Extend LVM cleanly, restore firewall access, fix DNS, and confirm zero errors on `mount -a`."
      },
      {
        id: "w2u",
        cert: "LFCS",
        domain: "Networking",
        title: "Sun: Timed mini mock #2 (Full LFCS Readiness)",
        detail: "60-minute full LFCS simulation across all 5 domains + take an LFCS Knowledge Test.",
        commands: "Run LFCS filtered Knowledge Test + 2 LFCS Hands-On Drills",
        context: "Aim for >= 85% accuracy on LFCS quiz questions and smooth terminal execution without googling basic flags.",
        verify: "Pass LFCS quiz >= 85% and resolve any weak topics before diving into Kubernetes."
      }
    ]
  },
  {
    id: "w3",
    cert: "CKA",
    title: "Week 3: Kubernetes Architecture, Core Workloads & CLI Speed",
    goal: "Become fast with imperative kubectl, understand control-plane internals, and master Pods, Deployments, Services, and Configs.",
    open: false,
    tasks: [
      {
        id: "w3d1",
        cert: "CKA",
        domain: "Cluster Architecture",
        title: "Mon: K8s architecture, kubeconfig contexts & shell speed setup",
        detail: "Map control-plane (apiserver, etcd, scheduler, controller-manager) and node (kubelet, kube-proxy, containerd) roles; practice kubectl contexts & JSONPath.",
        commands: "k config get-contexts; k config use-context <ctx>; k get componentstatuses; k get pods -n kube-system -o wide; k explain pod.spec --recursive",
        context: "In kubeadm clusters, control-plane components run as **Static Pods** managed directly by the control-plane `kubelet` reading `/etc/kubernetes/manifests/*.yaml`. Deleting one via kubectl causes kubelet to recreate it immediately.",
        verify: "Set up `k`/`$do`/`~/.vimrc` from memory in under 60 seconds and query node IPs with `-o custom-columns`."
      },
      {
        id: "w3d2",
        cert: "CKA",
        domain: "Workloads & Scheduling",
        title: "Tue: Pods, multi-container patterns (init & sidecar) & ReplicaSets",
        detail: "Build single and multi-container pods sharing an emptyDir volume (log shipper sidecar, initContainer dependency check).",
        commands: "k run web --image=nginx $do > pod.yaml; k logs <pod> -c <container> --previous; k exec -it <pod> -c <container> -- sh",
        context: "Containers in the same Pod share a single Linux network namespace (`localhost` + IP) and IPC namespace, while keeping separate mount/PID namespaces unless `shareProcessNamespace: true` is set. Native sidecars use `initContainers` with `restartPolicy: Always`.",
        verify: "Deploy a Pod with an initContainer that seeds a file into `emptyDir` and a sidecar container that tails it."
      },
      {
        id: "w3d3",
        cert: "CKA",
        domain: "Workloads & Scheduling",
        title: "Wed: Deployments, rollout strategies, scaling & rollbacks",
        detail: "Manage RollingUpdate (`maxSurge`, `maxUnavailable`), record changes, pause/resume rollouts, and roll back broken releases.",
        commands: "k set image deploy/web nginx=nginx:1.27; k rollout status deploy/web; k rollout history deploy/web; k rollout undo deploy/web --to-revision=1",
        context: "Deployments manage ReplicaSets; each Pod template change creates a new ReplicaSet while keeping old ones scaled to 0 (`revisionHistoryLimit`, default 10) for instant rollback.",
        verify: "Perform a zero-downtime update, intentionally break the image, verify rollback to revision 1, and inspect RS ownership."
      },
      {
        id: "w3d4",
        cert: "CKA",
        domain: "Services & Networking",
        title: "Thu: Services (ClusterIP/NodePort/Headless) & EndpointSlices",
        detail: "Expose workloads, map port vs targetPort vs nodePort, and diagnose empty Endpoints/EndpointSlices.",
        commands: "k expose deploy web --port=80 --target-port=8080 --type=NodePort; k get ep,endpointslices; k get pods --show-labels",
        context: "`kube-proxy` watches Services and EndpointSlices to program iptables/IPVS rules on every node. A Service only populates endpoints for Pods that BOTH match its selector labels AND pass their readinessProbe.",
        verify: "Create ClusterIP and NodePort services, intentionally mismatch a label, diagnose empty endpoints, and fix."
      },
      {
        id: "w3d5",
        cert: "CKA",
        domain: "Workloads & Scheduling",
        title: "Fri: ConfigMaps, Secrets, Namespaces & env/volume injection",
        detail: "Inject config via `envFrom`, `valueFrom`, and projected volume mounts (`subPath` caveat), and understand Secret base64 encoding.",
        commands: "k create cm cfg --from-literal=MODE=prod; k create secret generic creds --from-literal=key=val; k get secret creds -o jsonpath='{.data.key}' | base64 -d",
        context: "Secrets are only base64-encoded (NOT encrypted) in etcd by default! Also note: ConfigMaps mounted via `subPath` do NOT auto-update when the ConfigMap changes; full directory mounts do update asynchronously.",
        verify: "Mount a ConfigMap as a read-only file and inject a Secret key as an environment variable, then verify inside the pod."
      },
      {
        id: "w3s",
        cert: "CKA",
        domain: "Troubleshooting",
        title: "Sat: Comprehensive CKA foundations lab",
        detail: "Fix a multi-layer broken app: wrong namespace, CrashLoopBackOff bad command, mismatched Service selector, missing ConfigMap.",
        commands: "k get all -A; k describe pod; k logs --previous; k get events --sort-by=.lastTimestamp",
        context: "Always work bottom-up or top-down systematically: Pod Running -> Pod Ready -> Service Endpoints populated -> DNS resolves -> Client reaches Service.",
        verify: "Restore full end-to-end HTTP 200 response from a temporary curl/busybox pod."
      },
      {
        id: "w3u",
        cert: "CKA",
        domain: "Workloads & Scheduling",
        title: "Sun: Timed mini mock #3 (Core Workloads)",
        detail: "60-minute CKA foundation sprint using only official Kubernetes docs and terminal.",
        commands: "Complete 2 CKA Core Drills + CKA Knowledge Test",
        context: "Practice generating every manifest imperatively with `$do` rather than hand-typing YAML.",
        verify: "Zero syntax errors on `k apply -f` and >= 80% on CKA foundation questions."
      }
    ]
  },
  {
    id: "w4",
    cert: "CKA",
    title: "Week 4: Scheduling, Autoscaling (HPA), Probes & Stateful Workloads",
    goal: "Master Kubernetes scheduling decisions, resource governance, autoscaling, and specialized controllers.",
    open: false,
    tasks: [
      {
        id: "w4d1",
        cert: "CKA",
        domain: "Workloads & Scheduling",
        title: "Mon: Resource requests/limits, QoS classes, LimitRange & ResourceQuota",
        detail: "Configure CPU/memory requests & limits, observe OOMKilled (Exit 137) vs CPU throttling, and enforce namespace quotas.",
        commands: "k top nodes; k top pods -A --sort-by=memory; k describe quota -n prod; k describe limitrange -n prod",
        context: "CPU is a compressible resource (hitting limit causes throttling, not death). Memory is incompressible (exceeding limit triggers kernel OOMKiller, Exit Code 137). Pods with `requests == limits` get **Guaranteed** QoS and are evicted last.",
        verify: "Set a namespace ResourceQuota + LimitRange and observe how a Pod without explicit limits inherits defaults."
      },
      {
        id: "w4d2",
        cert: "CKA",
        domain: "Workloads & Scheduling",
        title: "Tue: Health probes (startup, readiness, liveness) & HPA autoscaling",
        detail: "Configure all three probes and create a HorizontalPodAutoscaler v2 targeting CPU/memory with Metrics Server verification.",
        commands: "k autoscale deploy api --cpu-percent=50 --min=2 --max=8; k get hpa; k describe hpa api; k top pods",
        context: "HPA requires (1) a healthy `metrics-server` serving `metrics.k8s.io` AND (2) CPU/memory `requests` defined on the target Pod containers — without `requests`, HPA shows `<unknown>/50%` and never scales!",
        verify: "Configure an HPA with `behavior.scaleDown.stabilizationWindowSeconds` and confirm live metric values in `k get hpa`."
      },
      {
        id: "w4d3",
        cert: "CKA",
        domain: "Workloads & Scheduling",
        title: "Wed: Taints, tolerations, nodeSelector, nodeAffinity & podAntiAffinity",
        detail: "Control placement with taints (NoSchedule/PreferNoSchedule/NoExecute), tolerations, and required/preferred affinity rules.",
        commands: "k taint nodes node01 env=prod:NoSchedule; k taint nodes node01 env=prod:NoSchedule-; k label nodes node01 disk=ssd",
        context: "Crucial exam distinction: a **toleration** permits a Pod to schedule on a tainted node, it does NOT attract it there! To force a Pod onto a specific node, pair a toleration with `nodeSelector` or `nodeAffinity`.",
        verify: "Taint a node with `NoSchedule`, verify a normal Pod stays Pending, then schedule a Pod exclusively onto that node."
      },
      {
        id: "w4d4",
        cert: "CKA",
        domain: "Workloads & Scheduling",
        title: "Thu: DaemonSets, Static Pods, StatefulSets & PodDisruptionBudgets",
        detail: "Deploy node-wide DaemonSets, inspect static pod manifests, configure StatefulSets with headless Services, and set PDBs.",
        commands: "k get ds,sts,pdb -A; ls /etc/kubernetes/manifests; k explain pdb.spec",
        context: "StatefulSets give pods deterministic ordinals (`app-0`, `app-1`), stable DNS (`app-0.svc.ns.svc.cluster.local`), and dedicated per-pod PVCs via `volumeClaimTemplates`. PDBs protect availability during voluntary disruptions like `kubectl drain`.",
        verify: "Create a Static Pod on a node by placing YAML in the kubelet's `staticPodPath` and verify its mirror Pod appears in API."
      },
      {
        id: "w4d5",
        cert: "CKA",
        domain: "Workloads & Scheduling",
        title: "Fri: Jobs, CronJobs & PriorityClasses",
        detail: "Configure `completions`, `parallelism`, `backoffLimit`, `activeDeadlineSeconds`, `concurrencyPolicy`, and `ttlSecondsAfterFinished`.",
        commands: "k create job pi --image=perl -- perl -Mbignum=bpi -wle 'print bpi(200)'; k create job manual --from=cronjob/nightly",
        context: "`k create job test-run --from=cronjob/<name>` lets you immediately test a CronJob on the exam without waiting for its cron schedule!",
        verify: "Create a CronJob with `concurrencyPolicy: Forbid` and manually trigger a Job from it to verify completion."
      },
      {
        id: "w4s",
        cert: "CKA",
        domain: "Troubleshooting",
        title: "Sat: Comprehensive scheduling & workload lab",
        detail: "Resolve Pending pods (taint + affinity conflict), OOMKilled container, misconfigured livenessProbe, and broken HPA (`<unknown>`).",
        commands: "k describe pod; k get events; k describe node; k get hpa; k get apiservice v1beta1.metrics.k8s.io",
        context: "When `kubectl top` or HPA fails, check `k get apiservice v1beta1.metrics.k8s.io` and metrics-server logs (`--kubelet-insecure-tls` is a common lab fix).",
        verify: "All pods Running & Ready, HPA reporting actual percentages."
      },
      {
        id: "w4u",
        cert: "CKA",
        domain: "Workloads & Scheduling",
        title: "Sun: Timed mini mock #4 (Scheduling & Autoscaling)",
        detail: "60-minute workload, HPA, and scheduling debug sprint.",
        commands: "Complete HPA & Scheduling Hands-On Drills",
        context: "Build instant recognition of `0/3 nodes are available` scheduler messages.",
        verify: "Diagnose and fix 5 scheduling failures in under 15 minutes."
      }
    ]
  },
  {
    id: "w5",
    cert: "CKA",
    title: "Week 5: Kubernetes Networking (Gateway API, Ingress, NetPol) & Storage",
    goal: "Master CoreDNS, Ingress, modern Gateway API, NetworkPolicies, CNI, and Persistent Storage lifecycle.",
    open: false,
    tasks: [
      {
        id: "w5d1",
        cert: "CKA",
        domain: "Services & Networking",
        title: "Mon: Cluster DNS (CoreDNS) & CNI networking fundamentals",
        detail: "Inspect CoreDNS ConfigMap, trace pod-to-service FQDN resolution, and understand CNI plugins (Calico, Flannel, Cilium).",
        commands: "k get cm coredns -n kube-system -o yaml; k run dns --image=busybox:1.28 --rm -it -- nslookup kubernetes.default; ls /etc/cni/net.d/",
        context: "Pod DNS FQDN format is `<svc>.<ns>.svc.cluster.local`. Notice that BusyBox >1.28 sometimes has a musl DNS nslookup bug — `busybox:1.28` or `nicolaka/netshoot` or `dig` gives reliable diagnostics.",
        verify: "Verify cross-namespace DNS lookup and inspect the cluster's active CNI configuration in `/etc/cni/net.d/`."
      },
      {
        id: "w5d2",
        cert: "CKA",
        domain: "Services & Networking",
        title: "Tue: Ingress & Gateway API (GatewayClass, Gateway, HTTPRoute)",
        detail: "Configure traditional Ingress rules (host/path/IngressClass) AND migrate/create Gateway API Gateway + HTTPRoute resources.",
        commands: "k get ingressclass,ing -A; k get gatewayclass,gateway,httproute -A; k describe httproute <name>",
        context: "**Major 2025/2026 CKA update!** Gateway API separates roles: infra team owns `GatewayClass` & `Gateway` (listeners/TLS), app team owns `HTTPRoute` (path/header matching, traffic splitting weights). Always check `status.conditions` (`Accepted`, `ResolvedRefs`) on both Gateway and HTTPRoute!",
        verify: "Migrate a path-based Ingress into a `Gateway` + `HTTPRoute` and verify `Accepted: True` and HTTP 200 routing."
      },
      {
        id: "w5d3",
        cert: "CKA",
        domain: "Storage",
        title: "Wed: StorageClass, PV, PVC, volumeBindingMode & expansion",
        detail: "Provision static and dynamic volumes, understand Retain vs Delete, WaitForFirstConsumer, and online PVC expansion.",
        commands: "k get sc,pv,pvc -A; k patch sc local-path -p '{\"metadata\":{\"annotations\":{\"storageclass.kubernetes.io/is-default-class\":\"true\"}}}'",
        context: "A PVC with `volumeBindingMode: WaitForFirstConsumer` stays **Pending** intentionally until a Pod mounts it — so the provisioner creates the volume in the exact Availability Zone where the Pod is scheduled!",
        verify: "Create a StorageClass with `allowVolumeExpansion: true`, bind a PVC to a Pod, and verify persistence after Pod recreation."
      },
      {
        id: "w5d4",
        cert: "CKA",
        domain: "Services & Networking",
        title: "Thu: NetworkPolicies (Ingress, Egress, Default-Deny, DNS allowance)",
        detail: "Write default-deny policies and fine-grained podSelector + namespaceSelector + ipBlock rules (AND vs OR YAML trap!).",
        commands: "k get netpol -A; k describe netpol <name>; k get ns --show-labels",
        context: "**Top CKA/CKS YAML Trap:** Under `from:`/`to:`, a single list item with BOTH `namespaceSelector` and `podSelector` (no extra `-`) is an **AND**. Putting a hyphen `-` before `podSelector` makes it two list items — an **OR** (allowing ALL pods in the namespace OR matching pods in the current namespace!). Also: any Egress policy blocks CoreDNS unless you allow UDP/TCP port 53!",
        verify: "Apply a default-deny-all policy, allow only frontend->backend:8080 + DNS egress, and verify allowed/blocked paths with curl/nc."
      },
      {
        id: "w5d5",
        cert: "CKA",
        domain: "Cluster Architecture",
        title: "Fri: Helm & Kustomize cluster component management",
        detail: "Add Helm repos, inspect/override chart values, upgrade/rollback releases, and apply Kustomize bases/overlays.",
        commands: "helm repo add bitnami https://charts.bitnami.com/bitnami; helm install app repo/chart -n prod --create-namespace -f values.yaml; helm template; k apply -k overlays/prod",
        context: "**Major 2025/2026 CKA update!** Helm uses Go templates + release history (`helm ls -A`, `helm rollback`). Kustomize is template-free (`kustomization.yaml`) built directly into `kubectl -k` for patching bases per environment.",
        verify: "Install & upgrade a Helm chart with custom values, and use `kubectl kustomize` to preview an overlay patch before applying."
      },
      {
        id: "w5s",
        cert: "CKA",
        domain: "Troubleshooting",
        title: "Sat: Comprehensive networking & storage lab",
        detail: "Compound failure: CoreDNS broken + NetworkPolicy blocking egress DNS + PVC stuck Pending + HTTPRoute not attached.",
        commands: "k get netpol,ep,ing,httproute,pvc,pv -A; k logs -n kube-system -l k8s-app=kube-dns",
        context: "Tracing packet flow systematically (Pod -> DNS -> NetPol -> Service/EP -> Ingress/Gateway) saves huge time under exam pressure.",
        verify: "Fix all 4 breakages and prove end-to-end traffic and persistent writes."
      },
      {
        id: "w5u",
        cert: "CKA",
        domain: "Services & Networking",
        title: "Sun: Timed mini mock #5 (Networking, Gateway API, Helm & Storage)",
        detail: "75-minute mixed CKA scenario set covering Gateway API, NetworkPolicy, Helm/Kustomize, and PVCs.",
        commands: "Complete Gateway API + NetworkPolicy + Helm Hands-On Drills",
        context: "Verify you can read `Gateway` and `HTTPRoute` docs swiftly and spot NetPol AND/OR bugs on sight.",
        verify: "Pass Networking & Storage quiz questions >= 85%."
      }
    ]
  },
  {
    id: "w6",
    cert: "CKA",
    title: "Week 6: Cluster Administration, kubeadm Upgrades, etcd & CRDs",
    goal: "Master high-weight CKA cluster administration: etcd backup/restore, kubeadm upgrades, node recovery, and CRDs/Operators.",
    open: false,
    tasks: [
      {
        id: "w6d1",
        cert: "CKA",
        domain: "Cluster Architecture",
        title: "Mon: kubeadm bootstrap, join, certificates & HA control plane",
        detail: "Inspect /etc/kubernetes/pki, kubeadm-config, renew expiring certs, and understand joining worker/control-plane nodes.",
        commands: "kubeadm certs check-expiration; kubeadm certs renew all; kubeadm token create --print-join-command; openssl x509 -in /etc/kubernetes/pki/apiserver.crt -noout -text",
        context: "After `kubeadm certs renew all`, static pods (`apiserver`, `controller-manager`, `scheduler`) must reload to pick up the new certs (move manifests out of `/etc/kubernetes/manifests` briefly or restart containers via `crictl`).",
        verify: "Check cert expiry, generate a valid join command, and inspect kubelet client cert paths."
      },
      {
        id: "w6d2",
        cert: "CKA",
        domain: "Troubleshooting",
        title: "Tue: Node NotReady, kubelet & containerd diagnostics",
        detail: "Diagnose stopped/misconfigured kubelet, broken kubelet.conf or config.yaml, swap enabled, or crashed containerd.",
        commands: "k describe node <node>; ssh <node> 'systemctl status kubelet containerd; journalctl -u kubelet -n 50 --no-pager; crictl ps -a'",
        context: "Node NotReady causes usually fall into 4 buckets: (1) `kubelet` stopped/crashing (check `/var/lib/kubelet/config.yaml` and `/etc/kubernetes/kubelet.conf`), (2) `containerd` down, (3) disk/memory/PID pressure, or (4) CNI plugin broken.",
        verify: "Recover a NotReady worker node with a misconfigured kubelet flag and confirm `Ready` status."
      },
      {
        id: "w6d3",
        cert: "CKA",
        domain: "Cluster Architecture",
        title: "Wed: etcd backup & disaster recovery restore",
        detail: "Take verified etcd snapshots with TLS certs and perform a full restore to a new data-dir + manifest hostPath update.",
        commands: "ETCDCTL_API=3 etcdctl snapshot save /tmp/etcd.db --endpoints=https://127.0.0.1:2379 --cacert=... --cert=... --key=...; etcdutl snapshot restore /tmp/etcd.db --data-dir=/var/lib/etcd-restored",
        context: "Grab the exact `--cacert` (`--trusted-ca-file`), `--cert` (`--cert-file`), and `--key` (`--key-file`) directly from `/etc/kubernetes/manifests/etcd.yaml`! On restore, update the `etcd-data` hostPath `path:` in `etcd.yaml` to the new `--data-dir` so kubelet restarts etcd cleanly.",
        verify: "Backup etcd, delete a test namespace, restore snapshot to a new data-dir, and confirm the deleted namespace returns!"
      },
      {
        id: "w6d4",
        cert: "CKA",
        domain: "Cluster Architecture",
        title: "Thu: kubeadm cluster upgrade & node maintenance (drain/uncordon)",
        detail: "Execute exact minor-version upgrade sequence: control plane first, then drain -> upgrade kubeadm/kubelet/kubectl -> uncordon workers.",
        commands: "k drain <node> --ignore-daemonsets --delete-emptydir-data; apt-get install -y kubeadm=1.32.x-*; kubeadm upgrade plan; kubeadm upgrade apply v1.32.x; systemctl daemon-reload && systemctl restart kubelet; k uncordon <node>",
        context: "Never skip a minor version (e.g., 1.30 -> 1.31 -> 1.32, never 1.30 -> 1.32 directly). Always upgrade `kubeadm` first on each node, run `kubeadm upgrade apply` (first CP) or `kubeadm upgrade node` (other CPs & workers), then upgrade `kubelet` & `kubectl`.",
        verify: "Recite and run the full 7-step control-plane + worker upgrade sequence without errors."
      },
      {
        id: "w6d5",
        cert: "CKA",
        domain: "Cluster Architecture",
        title: "Fri: CRDs, Custom Resources, Operators & crictl runtime debugging",
        detail: "Inspect CRDs and API versions (`kubectl api-resources`), debug operator controllers, and use crictl for low-level container triage.",
        commands: "k get crd; k api-resources; k explain <custom-resource>; crictl ps -a; crictl pods; crictl logs <cid>",
        context: "**Major 2025/2026 CKA update!** Operators extend the Kubernetes control loop using CRDs + a controller Deployment. When a Custom Resource isn't reconciling, check `k describe <cr>` AND the operator pod's logs.",
        verify: "Inspect an installed CRD's schema via `k explain`, list its custom resources, and debug a static pod via `crictl`."
      },
      {
        id: "w6s",
        cert: "CKA",
        domain: "Troubleshooting",
        title: "Sat: Comprehensive control-plane recovery lab",
        detail: "Compound admin scenario: crashed kube-apiserver typo in manifest + Node NotReady + etcd restore + drain/upgrade check.",
        commands: "crictl ps -a; crictl logs; journalctl -u kubelet; etcdutl snapshot status",
        context: "When `kubectl` returns `connection refused` on port 6443, jump straight to `/etc/kubernetes/manifests/kube-apiserver.yaml`, `crictl logs`, and `journalctl -u kubelet`.",
        verify: "Restore the control plane, verify all system pods Running, and verify restored cluster state."
      },
      {
        id: "w6u",
        cert: "CKA",
        domain: "Cluster Architecture",
        title: "Sun: Timed mini mock #6 (Full CKA Exam Readiness)",
        detail: "75–90 minute CKA admin + troubleshooting mock + full CKA Knowledge Test.",
        commands: "Run CKA filtered Knowledge Test + etcd & Node Recovery Drills",
        context: "This marks full CKA readiness. Ensure your Troubleshooting (30%) and Cluster Admin (25%) confidence is rock-solid.",
        verify: "Score >= 85% on CKA Knowledge Test and complete all 6 CKA Hands-On Drills."
      }
    ]
  },
  {
    id: "w7",
    cert: "CKS",
    title: "Week 7: CKS Cluster & System Hardening (RBAC, CIS, AppArmor, Seccomp)",
    goal: "Harden the Kubernetes control plane, worker OS, kernel surface, RBAC, and TLS boundaries.",
    open: false,
    tasks: [
      {
        id: "w7d1",
        cert: "CKS",
        domain: "Cluster Hardening",
        title: "Mon: RBAC auditing, least privilege & API server restriction",
        detail: "Hunt over-privileged ClusterRoleBindings (cluster-admin, wildcards, secrets access), test with can-i, and harden kube-apiserver flags.",
        commands: "k auth can-i --list --as=system:serviceaccount:ns:sa; k get clusterrolebindings -o wide; grep -E 'anonymous-auth|authorization-mode' /etc/kubernetes/manifests/kube-apiserver.yaml",
        context: "Always verify `--anonymous-auth=false`, `--authorization-mode=Node,RBAC` (NEVER `AlwaysAllow`!), and remove insecure ports/excessive bindings. Removing `system:anonymous` ClusterRoleBindings is a classic CKS task.",
        verify: "Audit a namespace's RBAC, strip wildcard permissions down to exact verbs/resources, and prove via `k auth can-i`."
      },
      {
        id: "w7d2",
        cert: "CKS",
        domain: "Cluster Hardening",
        title: "Tue: ServiceAccount hardening & kubelet API security",
        detail: "Disable default SA token automounting (`automountServiceAccountToken: false`), bind dedicated SAs, and harden kubelet config.",
        commands: "k patch sa default -n app -p '{\"automountServiceAccountToken\": false}'; cat /var/lib/kubelet/config.yaml",
        context: "By default every pod mounts `/var/run/secrets/kubernetes.io/serviceaccount/token`. If compromised, attackers use that JWT against the API server. Also harden kubelet: `authentication.anonymous.enabled: false`, `authorization.mode: Webhook`, `readOnlyPort: 0`.",
        verify: "Confirm a pod has no `/var/run/secrets/kubernetes.io/serviceaccount` mount and kubelet rejects unauthenticated port 10250 requests."
      },
      {
        id: "w7d3",
        cert: "CKS",
        domain: "Minimize Microservice Vulnerabilities",
        title: "Wed: Pod Security Standards (PSS/PSA) & hardened securityContext",
        detail: "Enforce `restricted` Pod Security Admission labels on namespaces and remediate non-compliant workloads.",
        commands: "k label ns prod pod-security.kubernetes.io/enforce=restricted pod-security.kubernetes.io/warn=restricted",
        context: "PodSecurityPolicy (PSP) is GONE. Modern K8s uses built-in **Pod Security Admission (PSA)** labels (`enforce`, `audit`, `warn` set to `privileged`, `baseline`, or `restricted`). `restricted` requires: `runAsNonRoot: true`, `allowPrivilegeEscalation: false`, `capabilities.drop: [ALL]`, and `seccompProfile.type: RuntimeDefault`.",
        verify: "Label a namespace `enforce=restricted`, watch a root Pod get rejected, then harden its `securityContext` until admitted."
      },
      {
        id: "w7d4",
        cert: "CKS",
        domain: "System Hardening",
        title: "Thu: Kernel hardening — AppArmor & Seccomp profiles",
        detail: "Load custom AppArmor profiles with apparmor_parser, apply via `securityContext.appArmorProfile` (K8s 1.30+ GA), and configure Seccomp.",
        commands: "apparmor_parser -q /etc/apparmor.d/custom-profile; aa-status; ls /var/lib/kubelet/seccomp/profiles/",
        context: "Seccomp filters Linux **syscalls** (`seccompProfile.type: RuntimeDefault` or `Localhost` relative to `/var/lib/kubelet/seccomp/`). AppArmor enforces **Mandatory Access Control** on files, capabilities, and network. Note: AppArmor profiles must be loaded on EVERY worker node where the Pod may schedule!",
        verify: "Load an AppArmor deny-write profile on a worker, apply it to a Pod, and verify `touch /tmp/test` is denied."
      },
      {
        id: "w7d5",
        cert: "CKS",
        domain: "Cluster Setup",
        title: "Fri: CIS Benchmarks (kube-bench), binary checksums & Ingress TLS",
        detail: "Run `kube-bench` against master & node, fix FAIL findings in apiserver/etcd/kubelet, verify binary SHA512, and configure Ingress TLS.",
        commands: "kube-bench run --targets master; kube-bench run --targets node; sha512sum /usr/bin/kubelet; k create secret tls app-tls --cert=tls.crt --key=tls.key",
        context: "`kube-bench` prints exact remediation instructions for every `[FAIL]` check. Remember to verify `--client-ca-file` on etcd (`--client-cert-auth=true`) and permissions (`chmod 600`) on kubeconfig & PKI keys.",
        verify: "Fix 3 `kube-bench` FAIL checks and re-run `kube-bench` to verify they flip to `[PASS]`."
      },
      {
        id: "w7s",
        cert: "CKS",
        domain: "System Hardening",
        title: "Sat: Comprehensive CKS hardening lab",
        detail: "Compound scenario: remediate kube-bench failures + enforce PSA restricted + load AppArmor profile + restrict node metadata (169.254.169.254).",
        commands: "kube-bench; aa-status; k get ns --show-labels; k get netpol -A",
        context: "Cloud metadata API (`169.254.169.254/32`) leaks node IAM credentials if pods can reach it — block it with an Egress NetworkPolicy `ipBlock.except: [169.254.169.254/32]`.",
        verify: "All hardening checks pass and cluster remains healthy."
      },
      {
        id: "w7u",
        cert: "CKS",
        domain: "Cluster Hardening",
        title: "Sun: Timed mini mock #7 (Cluster & System Hardening)",
        detail: "75-minute CKS hardening sprint covering RBAC, PSA, AppArmor/Seccomp, and CIS benchmarks.",
        commands: "Complete CKS Hardening Hands-On Drills + CKS Quiz",
        context: "Practice backing up `/etc/kubernetes/manifests/kube-apiserver.yaml` before EVERY control-plane edit.",
        verify: "Zero unintended API server downtime and >= 80% on CKS hardening quiz items."
      }
    ]
  },
  {
    id: "w8",
    cert: "CKS",
    title: "Week 8: CKS Microservice Isolation (etcd Encryption, Cilium, Istio, Sandboxing)",
    goal: "Master encryption at rest, Pod-to-Pod encryption (Cilium & Istio mTLS), RuntimeClass sandboxing, and admission guardrails.",
    open: false,
    tasks: [
      {
        id: "w8d1",
        cert: "CKS",
        domain: "Minimize Microservice Vulnerabilities",
        title: "Mon: Encrypting Kubernetes Secrets at rest in etcd",
        detail: "Create EncryptionConfiguration (aescbc + identity fallback), mount into kube-apiserver, enable flag, and re-encrypt existing secrets.",
        commands: "head -c 32 /dev/urandom | base64; k get secrets -A -o json | k replace -f -; ETCDCTL_API=3 etcdctl get /registry/secrets/default/mysecret | hexdump -C",
        context: "Order in `providers:` matters! Kubernetes encrypts new writes using the **FIRST** provider and tries all providers in order when reading. Putting `identity: {}` first disables encryption! After enabling, you MUST rewrite existing secrets (`k get secrets -A -o json | k replace -f -`) or old secrets stay plaintext in etcd.",
        verify: "Prove a secret in etcd starts with `k8s:enc:aescbc:v1:` instead of plaintext using `etcdctl get`."
      },
      {
        id: "w8d2",
        cert: "CKS",
        domain: "Minimize Microservice Vulnerabilities",
        title: "Tue: Pod-to-Pod encryption with Cilium & Istio STRICT mTLS",
        detail: "Inspect Cilium eBPF transparent encryption (WireGuard/IPsec) and enforce Istio `PeerAuthentication` with `mtls.mode: STRICT`.",
        commands: "cilium status; cilium encrypt status; k get peerauthentication -A; k label ns prod istio-injection=enabled",
        context: "**Major 2025/2026 CKS focus!** Cilium encrypts node-to-node Pod traffic transparently at L3/L4 in the kernel via eBPF + WireGuard/IPsec. Istio enforces L7 mutual TLS with Envoy sidecars via `PeerAuthentication` (`STRICT` rejects plaintext).",
        verify: "Write a namespace-scoped Istio `PeerAuthentication` enforcing `STRICT` mTLS and inspect Cilium encryption status."
      },
      {
        id: "w8d3",
        cert: "CKS",
        domain: "Minimize Microservice Vulnerabilities",
        title: "Wed: RuntimeClass & workload sandboxing (gVisor / Kata)",
        detail: "Create a `RuntimeClass` (`handler: runsc` or `kata`), schedule untrusted pods with `runtimeClassName`, and verify kernel isolation.",
        commands: "k get runtimeclass; k exec <sandboxed-pod> -- dmesg | grep -i gvisor",
        context: "Standard containers share the host Linux kernel — a single kernel CVE allows container escape. gVisor (`runsc`) intercepts syscalls in a user-space kernel; Kata runs each pod in a lightweight microVM.",
        verify: "Create a `RuntimeClass` for `runsc`, deploy a Pod using it, and confirm the sandboxed handler is active."
      },
      {
        id: "w8d4",
        cert: "CKS",
        domain: "Minimize Microservice Vulnerabilities",
        title: "Thu: Admission control — ValidatingAdmissionPolicy (CEL) & OPA Gatekeeper",
        detail: "Write Kubernetes-native `ValidatingAdmissionPolicy` + `ValidatingAdmissionPolicyBinding` or audit OPA Gatekeeper constraints.",
        commands: "k get validatingadmissionpolicy,validatingadmissionpolicybinding; k get constrainttemplates",
        context: "`ValidatingAdmissionPolicy` (GA in K8s 1.30+) enforces custom security guardrails using CEL expressions directly inside `kube-apiserver` — no external webhook pods required!",
        verify: "Block Deployments without `runAsNonRoot: true` or `:latest` tags using a ValidatingAdmissionPolicy."
      },
      {
        id: "w8d5",
        cert: "CKS",
        domain: "System Hardening",
        title: "Fri: Minimizing host OS footprint & network attack surface",
        detail: "Audit listening sockets, disable unnecessary systemd services, remove unneeded packages, and tighten host firewalls.",
        commands: "ss -tulpn; systemctl list-unit-files --state=enabled; dpkg -l / rpm -qa; ufw status numbered",
        context: "Every unneeded daemon (FTP, telnet, old compilers, exposed etcd on 0.0.0.0) expands blast radius on worker and control-plane nodes.",
        verify: "Identify and disable a rogue listening service and close its port on the host firewall."
      },
      {
        id: "w8s",
        cert: "CKS",
        domain: "Minimize Microservice Vulnerabilities",
        title: "Sat: Comprehensive microservice security lab",
        detail: "Enable etcd encryption at rest + configure gVisor RuntimeClass + enforce Istio STRICT mTLS + NetworkPolicy isolation.",
        commands: "etcdctl get /registry/secrets/...; k get runtimeclass,peerauthentication,netpol -A",
        context: "Defense-in-depth means layering isolation so breaking one layer (app) doesn't expose secrets, peer traffic, or the host kernel.",
        verify: "Verify encrypted etcd payload, sandboxed pod runtime, and strict mTLS policy."
      },
      {
        id: "w8u",
        cert: "CKS",
        domain: "Minimize Microservice Vulnerabilities",
        title: "Sun: Timed mini mock #8 (Microservice Security)",
        detail: "75-minute CKS drill focused on etcd encryption, sandboxing, and zero-trust networking.",
        commands: "Complete etcd Encryption & Sandbox Hands-On Drills",
        context: "Rehearse editing `kube-apiserver.yaml` volumeMounts accurately on the first try.",
        verify: "Zero apiserver boot errors and verified ciphertext in etcd."
      }
    ]
  },
  {
    id: "w9",
    cert: "CKS",
    title: "Week 9: CKS Supply Chain Security, Falco Runtime & Audit Logging",
    goal: "Master the 40% combined CKS weight of Supply Chain Security (20%) + Monitoring, Logging & Runtime Security (20%).",
    open: false,
    tasks: [
      {
        id: "w9d1",
        cert: "CKS",
        domain: "Supply Chain Security",
        title: "Mon: Image scanning (Trivy) & SBOMs (SPDX / CycloneDX)",
        detail: "Scan cluster images for CRITICAL/HIGH CVEs with Trivy, generate and inspect SBOMs, and understand Cosign verification.",
        commands: "trivy image --severity HIGH,CRITICAL nginx:1.25; trivy image --format spdx-json -o sbom.json alpine:3.20; bom generate --image alpine:3.20; cosign verify <image>",
        context: "**Major 2025/2026 CKS focus!** An SBOM lists every OS package & library inside an image (SPDX or CycloneDX format) so teams can instantly detect zero-day libraries like log4j or xz across fleets without re-scanning source code.",
        verify: "Scan all images in a namespace, identify pods running images with CRITICAL CVEs, and export an SPDX SBOM."
      },
      {
        id: "w9d2",
        cert: "CKS",
        domain: "Supply Chain Security",
        title: "Tue: Dockerfile & YAML static analysis + minimal base images",
        detail: "Harden Dockerfiles (distroless, multi-stage, non-root USER, digest pinning) and scan manifests with trivy config / kubesec / kube-linter.",
        commands: "trivy config ./manifests/; kubesec scan pod.yaml; kube-linter lint ./manifests/",
        context: "Distroless images remove shells (`/bin/sh`), `apt`/`apk`, and `curl`, making post-exploitation living-off-the-land attacks drastically harder. Pin images by `@sha256:...` digest so a compromised mutable tag (`:1.25`) cannot swap code.",
        verify: "Refactor an insecure root Ubuntu Dockerfile into a hardened multi-stage non-root distroless image and pass static checks."
      },
      {
        id: "w9d3",
        cert: "CKS",
        domain: "Supply Chain Security",
        title: "Wed: ImagePolicyWebhook admission controller",
        detail: "Wire up `ImagePolicyWebhook`: AdmissionConfiguration (`defaultAllow: false`), webhook kubeconfig, apiserver flags & hostPath mount.",
        commands: "--enable-admission-plugins=NodeRestriction,ImagePolicyWebhook --admission-control-config-file=/etc/kubernetes/epconfig/admission_config.json",
        context: "**Classic high-weight CKS task!** Set `defaultAllow: false` for **implicit deny** (fail-closed) when the external image scanner backend is unreachable. Don't forget to mount the config directory into `kube-apiserver.yaml`!",
        verify: "Enable ImagePolicyWebhook with `defaultAllow: false` and verify unauthorized images are denied at pod creation."
      },
      {
        id: "w9d4",
        cert: "CKS",
        domain: "Monitoring, Logging & Runtime",
        title: "Thu: Falco runtime threat detection & custom rules",
        detail: "Inspect Falco alerts (`journalctl -u falco`), identify compromised pods/syscalls, and write/override rules in `falco_rules.local.yaml`.",
        commands: "systemctl status falco; journalctl -u falco -f; falco -V /etc/falco/falco_rules.local.yaml; vim /etc/falco/falco_rules.local.yaml",
        context: "Falco hooks Linux syscalls via eBPF/kernel module in real time. Exam tasks often ask you to customize the `output:` format (`%evt.time,%user.uid,%proc.name,%k8s.pod.name`) or tune a rule condition without editing the default rules file.",
        verify: "Write a custom Falco rule alerting on reads of `/etc/shadow` inside containers, validate it, and trigger an alert."
      },
      {
        id: "w9d5",
        cert: "CKS",
        domain: "Monitoring, Logging & Runtime",
        title: "Fri: Kubernetes API Audit Logging & live container forensics",
        detail: "Author an `AuditPolicy` (levels: None/Metadata/Request/RequestResponse; stages), enable on apiserver, and trace rogue processes with strace/crictl.",
        commands: "--audit-policy-file=/etc/kubernetes/audit/policy.yaml --audit-log-path=/var/log/kubernetes/audit.log --audit-log-maxage=30 --audit-log-maxbackup=10 --audit-log-maxsize=100",
        context: "Audit policy rules are evaluated **top-to-bottom (first match wins)**! Always place specific rules (like `level: None` for noisy endpoints or `level: Metadata` for Secrets so you don't leak secret values into audit logs!) ABOVE broad catch-all rules.",
        verify: "Enable API audit logging, trigger a Secret read and Deployment create, and confirm exact JSON audit entries in the log."
      },
      {
        id: "w9s",
        cert: "CKS",
        domain: "Monitoring, Logging & Runtime",
        title: "Sat: Comprehensive CKS incident response & supply-chain lab",
        detail: "Detect a crypto-miner/shell pod via Falco -> trace PID via crictl & /proc -> delete/quarantine -> scan remaining images with Trivy -> enable Audit log.",
        commands: "journalctl -u falco; crictl inspect <id>; trivy image; tail -f /var/log/kubernetes/audit.log",
        context: "Combines live forensics, supply-chain hygiene, and audit visibility into one realistic security incident.",
        verify: "Contain the rogue workload, produce SBOM/CVE report, and confirm audit logs capture subsequent API events."
      },
      {
        id: "w9u",
        cert: "CKS",
        domain: "Supply Chain Security",
        title: "Sun: Timed mini mock #9 (Full CKS Exam Simulation)",
        detail: "90-minute full CKS mock across all 6 domains + CKS filtered Knowledge Test.",
        commands: "Complete all 6 CKS Hands-On Drills + CKS Knowledge Test",
        context: "CKS is tight on time because kube-apiserver restarts take 30–60s each — batch edits carefully and verify while moving to the next task.",
        verify: "Score >= 85% on CKS Knowledge Test and finish all 6 CKS Hands-On Drills cleanly."
      }
    ]
  },
  {
    id: "w10",
    cert: "CKA",
    title: "Week 10: Final Mastery, Cross-Stack Drills & Exam Readiness",
    goal: "Eliminate all weak topics, sharpen zero-notes command speed, and validate pass-readiness across LFCS, CKA, and CKS.",
    open: false,
    tasks: [
      {
        id: "w10d1",
        cert: "LFCS",
        domain: "Operations Deployment",
        title: "Mon: Weak-topic repair sprint #1 (Radar driven)",
        detail: "Run 'Test weak topics' and drill the top 2 missed domains in the Playbooks and Hands-On Drills tabs.",
        commands: "Use Weak Topics Radar + Spaced Repetition Mistake Log",
        context: "Closing your bottom 20% weak topics yields the highest score jump on performance-based exams.",
        verify: "Clear at least 50% of items from your Weak Topics Radar."
      },
      {
        id: "w10d2",
        cert: "CKA",
        domain: "Services & Networking",
        title: "Tue: Modern CKA deep-dive sprint (Gateway API + Helm + Kustomize + CRDs + HPA)",
        detail: "Run back-to-back exercises on the newest CKA syllabus topics so none of them slow you down on exam day.",
        commands: "helm upgrade --install; k apply -k; k get gateway,httproute,hpa,crd -A",
        context: "Many older study courses skip Gateway API, Kustomize, and CRDs — mastering them gives you an immediate edge on the current CKA.",
        verify: "Complete Gateway API, Helm/Kustomize, and HPA tasks cleanly under 25 minutes total."
      },
      {
        id: "w10d3",
        cert: "CKS",
        domain: "Supply Chain Security",
        title: "Wed: Modern CKS deep-dive sprint (SBOM + ImagePolicyWebhook + Cilium + Falco)",
        detail: "Rehearse the highest-leverage CKS 2025/2026 tasks without looking at notes first.",
        commands: "trivy image --format spdx-json; falco -V; kube-bench; etcdctl get",
        context: "Muscle memory on kube-apiserver static pod mounts (`volume` + `volumeMount`) separates 60% from 85%+ on CKS.",
        verify: "Configure Audit Logging + ImagePolicyWebhook + etcd Encryption with zero syntax errors."
      },
      {
        id: "w10d4",
        cert: "LFCS",
        domain: "Storage",
        title: "Thu: Zero-notes CLI & troubleshooting speed drill",
        detail: "Practice LFCS + CKA troubleshooting sequences (LVM, systemd, firewall, Node NotReady, CoreDNS, etcd restore) from memory.",
        commands: "Timed 45-minute no-notes run through Speed Toolkit & Playbooks",
        context: "In a 2-hour exam, saving 90 seconds per task gives you 25 extra minutes to verify every single answer before submitting.",
        verify: "Execute 10 core triage sequences from memory without consulting cheatsheets."
      },
      {
        id: "w10d5",
        cert: "CKA",
        domain: "Troubleshooting",
        title: "Fri: Killer.sh simulator #1 & deep mistake review",
        detail: "Take your first official Killer.sh session (included with LF exam registration — intentionally harder than the real exam!), then log every miss.",
        commands: "Official Killer.sh 2-hour exam simulation -> Mistake Log",
        context: "Killer.sh exams are significantly harder than the real LFCS/CKA/CKS. Scoring 60–70% on Killer.sh usually correlates with passing the real exam comfortably — reviewing the solutions for 36 hours afterward is pure gold.",
        verify: "Review every single Killer.sh question solution and add gaps to your Mistake Log."
      },
      {
        id: "w10s",
        cert: "CKS",
        domain: "Cluster Setup",
        title: "Sat: Full cross-stack incident capstone (Linux -> K8s -> Security)",
        detail: "Full-stack scenario: fix host disk/systemd/firewall -> repair kubelet & etcd -> harden RBAC/PSA/NetworkPolicy -> verify with kube-bench & Falco.",
        commands: "End-to-end LFCS + CKA + CKS verification",
        context: "True production expertise comes from seeing how Linux kernel primitives (cgroups, namespaces, iptables/eBPF, AppArmor, systemd) power every Kubernetes abstraction.",
        verify: "Complete full-stack recovery and hardening with zero warnings."
      },
      {
        id: "w10u",
        cert: "CKA",
        domain: "Cluster Architecture",
        title: "Sun: Final Knowledge Test (All 3 Certs) & Exam-Day Checklist",
        detail: "Score >= 90% on 20-question randomized tests for each cert, check ID/room/proctor requirements, and rest well before exam day.",
        commands: "20-question Knowledge Tests (LFCS, CKA, CKS) + clear Mistake Log",
        context: "On exam day: keep a clean desk, verify webcam/ID, rely only on the PSI VM's allowed documentation sites (no personal notes, cheatsheets, or browser bookmarks!), and never skip running `kubectl config use-context`!",
        verify: "Ready to sit and pass LFCS, CKA, and CKS with confidence."
      }
    ]
  }
];
