window.EXAM_DATA = window.EXAM_DATA || {};

window.EXAM_DATA.weeks = [
  {
    id: "w1",
    cert: "LFCS",
    title: "Week 1: Linux Core, Users/ACLs, systemd, Boot Recovery & Packages",
    goal: "Master Linux filesystem anatomy, users/ACLs/limits, systemd units/timers, boot/GRUB recovery, packages, and SSH/TLS.",
    open: true,
    tasks: [
      {
        id: "w1d1",
        cert: "LFCS",
        domain: "Essential Commands",
        title: "Mon: Disk space, inodes, deleted-open files, text pipelines & Git",
        detail: "Practice df -hT, df -i, du -xhd1, lsof +L1, find -exec, grep/sed/awk pipelines, and Git init/clone/branch/merge.",
        commands: "df -hT; df -i; du -xhd1 /var | sort -h; lsof +L1; git init && git checkout -b feat && git commit -am 'init'",
        context: "A filesystem can return 'No space left on device' even at 20% disk usage if inodes are exhausted OR if a deleted large file is still held open by a running daemon (`lsof +L1`). Git basics are an explicit LFCS Essential Commands competency.",
        verify: "Identify and reclaim a deleted-open file without rebooting, and merge a Git feature branch cleanly."
      },
      {
        id: "w1d2",
        cert: "LFCS",
        domain: "Users and Groups",
        title: "Tue: Users, groups, special bits, sudoers, ACLs, limits.conf & profiles",
        detail: "Manage accounts (useradd/usermod -aG/chage), SUID/SGID/Sticky bits, visudo drop-ins, POSIX ACLs, /etc/security/limits.conf, /etc/profile.d/, and LDAP/SSSD basics.",
        commands: "useradd -m -s /bin/bash -G dev alice; chage -M 90 alice; chmod 2770 /shared; setfacl -d -m u:bob:rx /shared; visudo -f /etc/sudoers.d/alice; ulimit -a",
        context: "SGID (2xxx) on a directory forces new files to inherit the directory's group; Sticky bit (1xxx) stops users from deleting others' files. Always use `usermod -aG` (`-a` appends instead of wiping existing groups) and configure persistent limits in `/etc/security/limits.conf`.",
        verify: "Create a shared folder with SGID + default ACLs, set a nofile limit in `/etc/security/limits.conf`, and check `sudo -l -U alice`."
      },
      {
        id: "w1d3",
        cert: "LFCS",
        domain: "Operations Deployment",
        title: "Wed: Processes, signals, scheduling (cron/at/timers), packages & sysctl",
        detail: "Control processes (ps/kill/nice), schedule cron/at/systemd timers, manage apt/dnf repos & packages, and persist kernel params with sysctl.",
        commands: "ps aux --sort=-%cpu; crontab -e; echo 'date > /tmp/at.out' | at now + 2 min; systemctl list-timers; apt-cache policy / dnf repolist; sysctl --system",
        context: "Runtime `sysctl -w` vanishes on reboot unless persisted in `/etc/sysctl.d/99-custom.conf`. Signals matter: SIGTERM (15) lets apps flush gracefully, SIGHUP (1) reloads configs, SIGKILL (9) terminates immediately.",
        verify: "Persist `net.ipv4.ip_forward=1`, configure a systemd `.timer` unit + `at` job, and query package ownership (`dpkg -S` / `rpm -qf`)."
      },
      {
        id: "w1d4",
        cert: "LFCS",
        domain: "Operations Deployment",
        title: "Thu: systemd units, resource limits (MemoryMax/CPUQuota) & boot/GRUB recovery",
        detail: "Build custom units, drop-ins (`systemctl edit`), cgroup service limits, rescue/emergency targets, root password reset (`rd.break`/`init=/bin/bash`), and fsck/xfs_repair.",
        commands: "systemctl --failed; systemctl edit <unit>; systemctl get-default; grub2-mkconfig / update-grub; e2fsck -f /dev/sdb1; xfs_repair /dev/sdc1",
        context: "Never edit vendor units in `/usr/lib/systemd/system/` — use `systemctl edit` drop-ins and `systemctl daemon-reload`. Understanding GRUB recovery (`rd.break` + `chroot /sysroot` + `touch /.autorelabel` on SELinux) and offline `fsck`/`xfs_repair` is vital for LFCS Operations.",
        verify: "Create a custom service with `Restart=on-failure` and `MemoryMax=256M`, and walk through boot target & root password recovery steps."
      },
      {
        id: "w1d5",
        cert: "LFCS",
        domain: "Networking",
        title: "Fri: SSH hardening, OpenSSL CSR/CA/s_client, SELinux/AppArmor, Containers & VMs",
        detail: "Harden sshd_config, generate CSRs & sign certs with a local CA (`openssl x509 -req`), test TLS with `s_client`, manage SELinux, run podman/docker containers & libvirt VMs.",
        commands: "sshd -t; openssl req -newkey rsa:2048 -nodes -keyout app.key -out app.csr; openssl s_client -connect host:443; restorecon -Rv /var/www; podman run -d -p 8081:80 --restart=always nginx; virsh list --all",
        context: "SELinux labels every file/process: `mv` preserves the old label (breaking nginx/httpd), whereas `cp` inherits the destination's label — fix permanently with `semanage fcontext -a` + `restorecon -Rv`. LFCS also tests container flags (`-p`, `-v`, `--restart`) and `virsh`/`virt-install` VM basics.",
        verify: "Validate `sshd -t`, sign a CSR with a local CA & inspect via `openssl s_client`, and manage a container + libvirt VM."
      },
      {
        id: "w1s",
        cert: "LFCS",
        domain: "Operations Deployment",
        title: "Sat: Comprehensive Linux triage lab #1",
        detail: "Chain scenario: full /var (deleted-open file) + broken systemd service + wrong ACLs + SSH config error + container restart policy.",
        commands: "df -h; df -i; lsof +L1; systemctl --failed; journalctl -xeu <svc>; sshd -T",
        context: "Real LFCS tasks run on per-task SSH hosts from `base` — practice entering clean, verifying persistence, and leaving zero failed units.",
        verify: "Recover all subsystems and prove cleanliness with `systemctl --failed` returning 0 units."
      },
      {
        id: "w1u",
        cert: "LFCS",
        domain: "Essential Commands",
        title: "Sun: Timed mini mock #1 (LFCS Core)",
        detail: "45–60 minute timed LFCS drill using ONLY local `man` pages and `--help` (no external web docs!).",
        commands: "man -k <keyword>; <cmd> --help; LFCS Hands-On Drills #1–#3",
        context: "LFCS does NOT allow external web browsing during the exam — building speed with `man -k`, `/search` inside man, and `/usr/share/doc/` is a massive advantage.",
        verify: "Complete Week 1 drills within time targets using only local terminal documentation."
      }
    ]
  },
  {
    id: "w2",
    cert: "LFCS",
    title: "Week 2: Linux Storage (LVM/NFS/autofs/iSCSI), Networking, NAT & LFCS Checkpoint",
    goal: "Master LVM online resizing, NFS/autofs/SMB, bonding/bridges, nftables/iptables NAT, reverse proxies, and hit LFCS Exam Readiness.",
    open: false,
    tasks: [
      {
        id: "w2d1",
        cert: "LFCS",
        domain: "Networking",
        title: "Mon: Interfaces, IPv4/IPv6, persistent static routes, bridges & bonding",
        detail: "Configure persistent IPs, static routes, Linux bridges, and active-backup/LACP bonds using `nmcli` or Netplan.",
        commands: "ip -br addr; nmcli con add type bond ifname bond0 mode active-backup; nmcli con mod eth0 +ipv4.routes '10.20.0.0/24 192.168.1.1'; ip route get 10.20.0.5",
        context: "`ip addr add` and `ip route add` vanish on reboot. LFCS expects persistence via NetworkManager (`nmcli`) on RHEL/Rocky or Netplan (`/etc/netplan/*.yaml` + `netplan apply`) on Ubuntu.",
        verify: "Add a persistent static route and bridge/bond config, reload networking, and confirm with `ip route`."
      },
      {
        id: "w2d2",
        cert: "LFCS",
        domain: "Networking",
        title: "Tue: Firewalls (nftables/iptables/ufw/firewalld), NAT & Reverse Proxy (nginx/HAProxy)",
        detail: "Configure packet filtering, port redirection/masquerading (`8888 -> 80`), and nginx/HAProxy load balancing — ALWAYS keeping LFCS ports 8080, 4505, 4506 open!",
        commands: "ss -tulpn; ufw allow 22/tcp 8080/tcp 4505/tcp 4506/tcp; nft list ruleset; iptables -t nat -A PREROUTING -p tcp --dport 8888 -j REDIRECT --to-port 80; nginx -t; haproxy -c -f /etc/haproxy/haproxy.cfg",
        context: "**CRITICAL LFCS EXAM RULE:** Never block incoming TCP ports `8080`, `4505`, or `4506` (official instruction, which also covers default firewall config files), and never redirect port `8080`. The instructions don't say why — 4505/4506 are SaltStack's default ports, so the exam harness likely relies on them. Practice redirects on a safe port like `8888`, and remember a `prerouting` redirect never applies to connections made from the host itself.",
        verify: "Configure NAT/port redirect (`8888 -> 80`) and an nginx/HAProxy reverse proxy while preserving ports 8080/4505/4506."
      },
      {
        id: "w2d3",
        cert: "LFCS",
        domain: "Networking",
        title: "Wed: DNS resolution & time sync (chrony/NTP)",
        detail: "Trace resolution order (/etc/nsswitch.conf, /etc/hosts, /etc/resolv.conf, systemd-resolved) and verify chrony NTP sync.",
        commands: "getent hosts <name>; dig +short @8.8.8.8 kubernetes.io; resolvectl status; chronyc sources -v; timedatectl",
        context: "Linux checks `/etc/nsswitch.conf` (`hosts: files dns`) first. `dig` queries DNS directly and bypasses `/etc/hosts`, whereas `getent hosts` follows the real OS resolution order.",
        verify: "Diagnose a misconfigured `/etc/hosts` vs DNS failure and confirm NTP synchronization with `chronyc tracking`."
      },
      {
        id: "w2d4",
        cert: "LFCS",
        domain: "Storage",
        title: "Thu: Partitions, LVM (PV/VG/LV), swap, tmpfs, /proc, /sys & iostat",
        detail: "Build GPT partitions & LVM volumes, extend online (`lvextend -r`), tune ext4 (`tune2fs`), configure swap & tmpfs, and monitor I/O with `iostat`.",
        commands: "lsblk -f; pvcreate /dev/sdb1; vgcreate vg_data /dev/sdb1; lvcreate -L 2G -n lv_app vg_data; lvextend -r -L +1G /dev/vg_data/lv_app; iostat -xz 1 3; findmnt --verify && mount -a",
        context: "XFS grows online (`xfs_growfs`) but CANNOT shrink; ext4 shrinks offline after `e2fsck -f`. Always mount by `UUID=` in `/etc/fstab` and inspect `/proc` & `/sys` virtual filesystems for live kernel metrics.",
        verify: "Create & extend an LVM volume + 512MB swapfile + tmpfs mount, validate with `findmnt --verify && mount -a`."
      },
      {
        id: "w2d5",
        cert: "LFCS",
        domain: "Storage",
        title: "Fri: NFS Server (/etc/exports), autofs, SMB/CIFS, iSCSI & tar/rsync backups",
        detail: "Export NFS shares, configure on-demand `autofs` maps, understand SMB/CIFS & iSCSI (`iscsiadm`), and run verifiable `tar`/`rsync` backups.",
        commands: "exportfs -rav; showmount -e localhost; cat /etc/auto.master; mount -t cifs //srv/share /mnt/smb; iscsiadm -m discovery -t st -p <ip>; tar -czpf backup.tar.gz /etc; rsync -avz --delete src/ dst/",
        context: "NFS server exports live in `/etc/exports` (`exportfs -rav` reloads them). `autofs` automatically mounts shares on access and unmounts after idle timeout—reducing hang risk vs static `/etc/fstab` mounts.",
        verify: "Export an NFS directory, mount it via `autofs` or `/etc/fstab` (`_netdev`), and verify a `tar` archive & `rsync` mirror."
      },
      {
        id: "w2s",
        cert: "LFCS",
        domain: "Storage",
        title: "Sat: Comprehensive Linux triage lab #2",
        detail: "Compound scenario: broken fstab mount + LVM out of space + nftables NAT + reverse proxy + autofs/NFS.",
        commands: "lsblk; vgs; lvs; ss -tulpn; ip route; nft list ruleset; chronyc sources",
        context: "Simulates real LFCS exam pacing where storage, networking, and firewall rules overlap.",
        verify: "Recover all subsystems cleanly without blocking 8080/4505/4506 and confirm zero errors on `mount -a`."
      },
      {
        id: "w2u",
        cert: "LFCS",
        domain: "Networking",
        title: "Sun: CHECKPOINT #1 — Full LFCS Readiness & Killer.sh Review",
        detail: "Take a 20-question LFCS Knowledge Test, complete all LFCS Hands-On Drills, and run your Killer.sh LFCS simulator before sitting LFCS!",
        commands: "Run LFCS Knowledge Test (>=85%) + all LFCS Drills + Killer.sh (standard registration)",
        context: "**Exam Checkpoint #1:** Sit **LFCS** right after completing Week 2 (or take a consolidation week if needed) while Linux commands are fresh. Note: standard LF registrations include 2 Killer.sh sessions (`-SINGLE` registrations do not).",
        verify: "Score >= 85% on LFCS quiz pool, zero Weak Queue items, and pass LFCS drills solo under time."
      }
    ]
  },
  {
    id: "w3",
    cert: "CKA",
    title: "Week 3: Kubernetes v1.37 Architecture, kubeadm Bootstrap & Core Workloads",
    goal: "Understand the exam SSH workflow, CNI/CSI/CRI, kubeadm node prep, and master Pods, Deployments, Services, and Configs.",
    open: false,
    tasks: [
      {
        id: "w3d1",
        cert: "CKA",
        domain: "Cluster Architecture",
        title: "Mon: K8s v1.37 architecture, exam SSH workflow & JSONPath speed",
        detail: "Master `base -> ssh <host> -> exit` workflow, inspect control-plane static pods & node daemons, understand CNI/CSI/CRI interfaces, and practice JSONPath.",
        commands: "k get pods -n kube-system -o wide; k get --raw='/readyz?verbose'; k explain pod.spec --recursive; k get nodes -o custom-columns=NAME:.metadata.name,IP:.status.addresses[0].address",
        context: "On LF exam hosts, each task gives you an `ssh <host>` command from `base` (exit back to `base` between tasks; never reboot `base`), and `k` + bash completion are already preconfigured. Note: `componentstatuses` is deprecated — use `k get --raw='/readyz?verbose'` and control-plane pods instead.",
        verify: "Query cluster health via `/readyz?verbose`, extract node IPs via `custom-columns`, and explain CNI vs CSI vs CRI."
      },
      {
        id: "w3d2",
        cert: "CKA",
        domain: "Workloads & Scheduling",
        title: "Tue: Pods, multi-container patterns (init & native sidecar) & ReplicaSets",
        detail: "Build single and multi-container pods sharing an `emptyDir` volume (log shipper sidecar, initContainer setup).",
        commands: "k run web --image=nginx:1.27 --dry-run=client -o yaml > pod.yaml; k logs <pod> -c <container> --previous; k exec -it <pod> -c <container> -- sh",
        context: "Containers in the same Pod share Linux `net`, `ipc` and `uts` namespaces (`localhost`, Pod IP and hostname), while keeping separate `mnt`/`pid` namespaces unless `shareProcessNamespace: true` is set. Native sidecars (GA since v1.33) are `initContainers` with `restartPolicy: Always`. Always put `--dry-run=client -o yaml` BEFORE `--`!",
        verify: "Deploy a Pod with an initContainer seeding a file into `emptyDir` and a sidecar container tailing it."
      },
      {
        id: "w3d3",
        cert: "CKA",
        domain: "Workloads & Scheduling",
        title: "Wed: Deployments, rollout strategies, scaling & rollbacks",
        detail: "Manage RollingUpdate (`maxSurge`, `maxUnavailable`), pause/resume rollouts, inspect history, and roll back broken releases.",
        commands: "k set image deploy/web nginx=nginx:1.27; k rollout status deploy/web; k rollout history deploy/web; k rollout undo deploy/web --to-revision=1",
        context: "Deployments manage ReplicaSets; each Pod template change creates a new ReplicaSet while preserving old ones scaled to 0 (`revisionHistoryLimit`, default 10) for instant rollback.",
        verify: "Perform a zero-downtime update, break an image intentionally, roll back to revision 1, and inspect ReplicaSet ownership."
      },
      {
        id: "w3d4",
        cert: "CKA",
        domain: "Services & Networking",
        title: "Thu: Services (ClusterIP/NodePort/Headless) & EndpointSlices",
        detail: "Expose workloads, map `port` vs `targetPort` vs `nodePort`, inspect `KUBE-SVC` iptables rules, and diagnose empty EndpointSlices.",
        commands: "k expose deploy web --port=80 --target-port=8080 --type=NodePort; k get endpointslices -l kubernetes.io/service-name=web -o wide; k get pods --show-labels",
        context: "`kube-proxy` watches Services & EndpointSlices to program `KUBE-SVC` / `KUBE-SEP` NAT chains on every node (or nftables / Cilium eBPF maps). A Service only sends traffic to Pods that match its selector AND pass `readinessProbe` — not-ready Pods stay in the EndpointSlice with `ready: false`. The legacy Endpoints API is deprecated since v1.33, so prefer EndpointSlices.",
        verify: "Create ClusterIP and NodePort services, intentionally mismatch a label, diagnose empty endpoints, and fix."
      },
      {
        id: "w3d5",
        cert: "CKA",
        domain: "Workloads & Scheduling",
        title: "Fri: ConfigMaps, Secrets, Namespaces & env/volume injection",
        detail: "Inject config via `envFrom`, `valueFrom`, and projected volume mounts (`subPath` caveat), and decode Secret base64 data.",
        commands: "k create cm cfg --from-literal=MODE=prod; k create secret generic creds --from-literal=key=val; k get secret creds -o jsonpath='{.data.key}' | base64 -d; echo",
        context: "Secrets are only base64-encoded (NOT encrypted) in etcd by default. ConfigMaps mounted via `subPath` do NOT auto-update when edited; full directory mounts update automatically via atomic symlink swap.",
        verify: "Mount a ConfigMap as a read-only file and inject a Secret key as an env var, then verify inside the pod."
      },
      {
        id: "w3s",
        cert: "CKA",
        domain: "Troubleshooting",
        title: "Sat: Comprehensive CKA foundations lab",
        detail: "Fix a multi-layer broken app: wrong namespace, CrashLoopBackOff bad command, mismatched Service selector, missing ConfigMap.",
        commands: "k get all -A; k describe pod; k logs --previous; k get events --sort-by=.lastTimestamp",
        context: "Always debug systematically: Pod Running → Pod Ready → EndpointSlices populated → CoreDNS resolves → Client reaches Service.",
        verify: "Restore full end-to-end HTTP 200 response from a temporary curl/busybox pod."
      },
      {
        id: "w3u",
        cert: "CKA",
        domain: "Workloads & Scheduling",
        title: "Sun: Timed mini mock #3 (Core Workloads)",
        detail: "60-minute CKA foundation sprint using only `kubernetes.io/docs` and terminal.",
        commands: "Complete 2 CKA Core Drills + CKA Knowledge Test",
        context: "Practice generating manifests imperatively (`--dry-run=client -o yaml` BEFORE `--`) rather than typing YAML by hand.",
        verify: "Zero syntax errors on `k apply -f` and >= 80% on CKA foundation questions."
      }
    ]
  },
  {
    id: "w4",
    cert: "CKA",
    title: "Week 4: Scheduling, Autoscaling (HPA), Quotas, PriorityClass & Stateful Workloads",
    goal: "Master scheduling decisions, cgroups v2 QoS/limits, PriorityClasses, HPA v2 autoscaling, and specialized controllers.",
    open: false,
    tasks: [
      {
        id: "w4d1",
        cert: "CKA",
        domain: "Workloads & Scheduling",
        title: "Mon: Resource requests/limits, cgroups v2 QoS, LimitRange, ResourceQuota & PriorityClass",
        detail: "Configure requests/limits, observe OOMKilled (Exit 137) vs CPU throttling, write LimitRange/ResourceQuota YAML, and create a PriorityClass.",
        commands: "k top nodes; k top pods -A --sort-by=memory; k describe quota,limitrange -n prod; k get priorityclass",
        context: "Under Linux cgroups v2, `limits.cpu` throttles via `cpu.max` (compressible), whereas `limits.memory` triggers OOMKiller via `memory.max` (Exit 137). Pods with `requests == limits` get **Guaranteed** QoS and are evicted last; `PriorityClass` controls preemption order.",
        verify: "Apply a LimitRange, ResourceQuota, and PriorityClass YAML and verify defaults/preemption behavior."
      },
      {
        id: "w4d2",
        cert: "CKA",
        domain: "Workloads & Scheduling",
        title: "Tue: Health probes (startup, readiness, liveness) & HPA v2 autoscaling",
        detail: "Configure all three probes and create a HorizontalPodAutoscaler v2 targeting CPU/memory with Metrics Server verification.",
        commands: "k autoscale deploy api --cpu-percent=50 --min=2 --max=8 --dry-run=client -o yaml > hpa.yaml; k get hpa; k describe hpa api; k top pods",
        context: "HPA requires (1) a healthy `metrics-server` serving `v1beta1.metrics.k8s.io` AND (2) `resources.requests.cpu` set on the target Deployment containers — without `requests`, HPA shows `<unknown>/50%` and never scales!",
        verify: "Patch `requests.cpu`, apply an HPA v2 with `behavior.scaleDown`, and confirm real percentage values in `k get hpa`."
      },
      {
        id: "w4d3",
        cert: "CKA",
        domain: "Workloads & Scheduling",
        title: "Wed: Taints, tolerations, nodeSelector, nodeAffinity & podAntiAffinity",
        detail: "Control placement with taints (NoSchedule/PreferNoSchedule/NoExecute), tolerations, and required/preferred affinity rules.",
        commands: "k taint nodes node01 env=prod:NoSchedule; k taint nodes node01 env=prod:NoSchedule-; k label nodes node01 disk=ssd",
        context: "A **toleration** only permits scheduling on a tainted node — it does NOT attract Pods there! Pair a toleration with `nodeSelector` or `nodeAffinity` to guarantee placement.",
        verify: "Taint a node `NoSchedule`, verify normal Pods stay Pending, then pin a Pod exclusively onto that node."
      },
      {
        id: "w4d4",
        cert: "CKA",
        domain: "Workloads & Scheduling",
        title: "Thu: DaemonSets, Static Pods, StatefulSets & PodDisruptionBudgets",
        detail: "Deploy node-wide DaemonSets, create Static Pods via kubelet's `staticPodPath`, configure StatefulSets with headless Services, and set PDBs.",
        commands: "k get ds,sts,pdb -A; grep staticPodPath /var/lib/kubelet/config.yaml; k explain pdb.spec",
        context: "StatefulSets provide stable ordinal identities (`app-0`, `app-1`), predictable DNS (`<pod>.<headless-svc>.<ns>.svc.cluster.local`, e.g. `web-0.web.prod.svc.cluster.local`), and dedicated per-pod PVCs via `volumeClaimTemplates`. PDBs guard availability during `kubectl drain`.",
        verify: "Create a Static Pod on a worker node and verify its mirror Pod appears in the API server."
      },
      {
        id: "w4d5",
        cert: "CKA",
        domain: "Workloads & Scheduling",
        title: "Fri: Jobs, CronJobs & multi-container log patterns",
        detail: "Configure `completions`, `parallelism`, `backoffLimit`, `activeDeadlineSeconds`, `concurrencyPolicy`, and test CronJobs immediately.",
        commands: "k create job pi --image=perl --dry-run=client -o yaml -- perl -Mbignum=bpi -wle 'print bpi(200)' > job.yaml; k create job manual --from=cronjob/nightly",
        context: "`k create job test-run --from=cronjob/<name>` lets you test a CronJob instantly on exam day without waiting for its cron trigger!",
        verify: "Create a CronJob with `concurrencyPolicy: Forbid` and manually trigger a Job from it to confirm completion."
      },
      {
        id: "w4s",
        cert: "CKA",
        domain: "Troubleshooting",
        title: "Sat: Comprehensive scheduling & workload troubleshooting lab",
        detail: "Resolve Pending pods (taint + affinity conflict), OOMKilled container, broken livenessProbe, and `<unknown>` HPA.",
        commands: "k describe pod; k get events; k describe node; k get hpa; k get apiservice v1beta1.metrics.k8s.io",
        context: "When `kubectl top` or HPA fails, check `k get apiservice v1beta1.metrics.k8s.io` and `metrics-server` pod logs.",
        verify: "All pods Running & Ready, HPA reporting actual percentages."
      },
      {
        id: "w4u",
        cert: "CKA",
        domain: "Workloads & Scheduling",
        title: "Sun: Timed mini mock #4 (Scheduling & Autoscaling)",
        detail: "60-minute workload, HPA, PriorityClass, and scheduling debug sprint.",
        commands: "Complete HPA & Scheduling Hands-On Drills",
        context: "Build instant recognition of `0/3 nodes are available` scheduler messages.",
        verify: "Diagnose and fix 5 scheduling failures in under 15 minutes."
      }
    ]
  },
  {
    id: "w5",
    cert: "CKA",
    title: "Week 5: Networking (Gateway API TLS, Ingress, CoreDNS, NetPol), Helm, Kustomize & Storage",
    goal: "Master CNI installation, CoreDNS Corefile edits, Gateway API (TLS + filters), Ingress, NetworkPolicies, Helm/Kustomize, and Storage.",
    open: false,
    tasks: [
      {
        id: "w5d1",
        cert: "CKA",
        domain: "Services & Networking",
        title: "Mon: CNI installation, CoreDNS Corefile edits & DNS debugging",
        detail: "Install/verify a CNI plugin (Calico/Flannel/Cilium), customize CoreDNS `Corefile` (custom forwarder/rewrite), and debug Pod DNS resolution.",
        commands: "k get cm coredns -n kube-system -o yaml; k rollout restart deploy/coredns -n kube-system; k run dns --image=busybox:1.28 --rm -it -- nslookup kubernetes.default; ls /etc/cni/net.d/",
        context: "Nodes stay `NotReady` after `kubeadm init` until a CNI plugin is installed! After editing the `coredns` ConfigMap `Corefile`, reload or `k rollout restart deploy/coredns -n kube-system` and watch CoreDNS logs for syntax errors.",
        verify: "Inspect `/etc/cni/net.d/`, test cross-namespace DNS lookup, and trace a CoreDNS ConfigMap edit."
      },
      {
        id: "w5d2",
        cert: "CKA",
        domain: "Services & Networking",
        title: "Tue: Complete Ingress YAML & Gateway API (TLS Listeners, Filters, Canary Splits)",
        detail: "Write full Ingress manifests AND Gateway API `Gateway` (HTTP + HTTPS TLS listeners) + `HTTPRoute` (RequestHeaderModifier/URLRewrite filters, weights, ReferenceGrant).",
        commands: "k get ingressclass,ing -A; k get gatewayclass,gateway,httproute,referencegrant -A; k describe httproute <name>",
        context: "**Major 2025/2026 CKA & Ecosystem Shift:** Community `ingress-nginx` was retired in March 2026 (no more releases or security fixes), making **Gateway API** critical both for CKA and real production work — while Ingress resources remain an explicit CKA competency. Always verify `Accepted: True` and `ResolvedRefs: True` in `k describe httproute`.",
        verify: "Configure a Gateway with HTTPS TLS listener + HTTPRoute with path/header filter and canary weights."
      },
      {
        id: "w5d3",
        cert: "CKA",
        domain: "Storage",
        title: "Wed: StorageClass, PV, PVC, WaitForFirstConsumer & online expansion",
        detail: "Provision static and dynamic volumes, set a single default StorageClass, understand Retain vs Delete, and expand PVCs.",
        commands: "k get sc,pv,pvc -A; k annotate sc fast-ssd storageclass.kubernetes.io/is-default-class='true' --overwrite",
        context: "A PVC using `volumeBindingMode: WaitForFirstConsumer` stays `Pending` intentionally until a Pod mounts it so the CSI provisioner creates the disk in the Pod's scheduled Availability Zone.",
        verify: "Create a StorageClass with `allowVolumeExpansion: true`, bind a PVC to a Pod, and verify data survives Pod deletion."
      },
      {
        id: "w5d4",
        cert: "CKA",
        domain: "Services & Networking",
        title: "Thu: NetworkPolicies (Default-Deny, AND vs OR trap, DNS egress)",
        detail: "Write default-deny policies and exact `namespaceSelector` + `podSelector` AND rules + CoreDNS egress allowances.",
        commands: "k get netpol -A; k describe netpol <name>; k get ns --show-labels",
        context: "**Top CKA/CKS YAML Trap:** Under `from:`/`to:`, one `-` item containing BOTH `namespaceSelector` and `podSelector` is **AND**; putting a second `-` before `podSelector` makes it **OR**! And any Egress policy blocks CoreDNS unless UDP/TCP 53 is allowed.",
        verify: "Apply default-deny-all, allow only `app=web` in `env=frontend` → `app=api:8080` + DNS, and verify allowed/blocked paths."
      },
      {
        id: "w5d5",
        cert: "CKA",
        domain: "Cluster Architecture",
        title: "Fri: Helm & Kustomize cluster component workflows",
        detail: "Add upstream Helm repos (avoid Bitnami free catalog in home labs due to 2025 restrictions!), inspect values, upgrade/rollback, and apply Kustomize overlays.",
        commands: "helm repo add metrics-server https://kubernetes-sigs.github.io/metrics-server/; helm show values metrics-server/metrics-server; helm upgrade --install ...; k kustomize overlays/prod; k apply -k overlays/prod",
        context: "**Home-Lab Note:** Bitnami cut back its free public catalog in 2025, so `bitnami/nginx` can fail to pull images in home labs—practice with active upstream charts (`metrics-server`, `jetstack/cert-manager`, `cilium`) or local charts. Remember `k apply -k` targets a directory containing `kustomization.yaml`.",
        verify: "Install/upgrade/rollback a Helm chart with custom values, and preview + apply a Kustomize overlay."
      },
      {
        id: "w5s",
        cert: "CKA",
        domain: "Troubleshooting",
        title: "Sat: Comprehensive networking & storage lab",
        detail: "Compound failure: CoreDNS broken + NetworkPolicy blocking egress DNS + PVC stuck Pending + HTTPRoute not attached.",
        commands: "k get netpol,ep,ing,httproute,pvc,pv -A; k logs -n kube-system -l k8s-app=kube-dns",
        context: "Tracing packet flow layer-by-layer (Pod → DNS → NetPol → Service/EP → Ingress/Gateway) saves huge time under exam pressure.",
        verify: "Fix all 4 breakages and prove end-to-end traffic and persistent writes."
      },
      {
        id: "w5u",
        cert: "CKA",
        domain: "Services & Networking",
        title: "Sun: Timed mini mock #5 (Networking, Gateway API, Helm & Storage)",
        detail: "75-minute mixed CKA scenario set covering Gateway API, NetworkPolicy, Helm/Kustomize, and PVCs.",
        commands: "Complete Gateway API + NetworkPolicy + Helm Hands-On Drills",
        context: "Verify you can navigate `gateway-api.sigs.k8s.io` and `helm.sh/docs` rapidly.",
        verify: "Pass Networking & Storage quiz questions >= 85%."
      }
    ]
  },
  {
    id: "w6",
    cert: "CKA",
    title: "Week 6: Cluster Admin (kubeadm Init/HA/Upgrade v1.37), CSR Users, Operators & CKA Checkpoint",
    goal: "Master kubeadm bootstrap & v1.37 upgrades, HA control planes, CSR user onboarding, Operators, Node recovery, and hit CKA Readiness.",
    open: false,
    tasks: [
      {
        id: "w6d1",
        cert: "CKA",
        domain: "Cluster Architecture",
        title: "Mon: kubeadm init/join from scratch, node prep, HA control plane & PKI map",
        detail: "Prepare Linux nodes (`overlay`/`br_netfilter`, `sysctl`, `containerd SystemdCgroup`, `pkgs.k8s.io` v1.37), run `kubeadm init` (incl. HA `--control-plane-endpoint` + `--upload-certs`), and inspect PKI certs.",
        commands: "modprobe -a overlay br_netfilter; sysctl --system; stat -fc %T /sys/fs/cgroup; grep -n SystemdCgroup /etc/containerd/config.toml; kubeadm init --control-plane-endpoint=lb:6443 --upload-certs --pod-network-cidr=192.168.0.0/16; kubeadm certs check-expiration",
        context: "Forgetting `SystemdCgroup = true` in `/etc/containerd/config.toml` causes kubelet/containerd cgroup driver mismatches and flapping pods — and a `sed` silently does nothing if the line is missing, so `grep` it. Since v1.35 the kubelet refuses cgroup v1 by default (`stat -fc %T /sys/fs/cgroup` must print `cgroup2fs`), and v1.36+ needs containerd 2.x. Note `modprobe` needs `-a` to load several modules at once. Understand which CA (`ca.crt`, `etcd/ca.crt`, `front-proxy-ca.crt`) signs which component cert.",
        verify: "Walk through full node prep + `kubeadm init` + CNI install + `kubeadm token create --print-join-command`."
      },
      {
        id: "w6d2",
        cert: "CKA",
        domain: "Troubleshooting",
        title: "Tue: Node NotReady, kubelet, containerd & static pod recovery",
        detail: "Diagnose stopped/misconfigured kubelet, wrong `/etc/kubernetes/kubelet.conf`, swap enabled, crashed containerd, or broken control-plane manifests via `crictl`.",
        commands: "k describe node <node>; systemctl status kubelet containerd; journalctl -u kubelet -n 50 --no-pager; crictl ps -a; crictl logs <cid>",
        context: "When `kubectl` returns `connection refused` on port 6443, `kubectl` is useless — drop immediately to `/etc/kubernetes/manifests/*.yaml`, `crictl ps -a`, `crictl logs`, and `journalctl -u kubelet`.",
        verify: "Recover both a NotReady worker node and a broken `kube-apiserver.yaml` static pod."
      },
      {
        id: "w6d3",
        cert: "CKA",
        domain: "Cluster Architecture",
        title: "Wed: User onboarding (CSR + kubeconfig) & etcd backup/restore + quorum",
        detail: "Create a user key + `CertificateSigningRequest`, approve it, build a kubeconfig, bind RBAC, and practice `etcdctl` backup / `etcdutl` restore + quorum math.",
        commands: "openssl req -new -key dev.key -out dev.csr -subj '/CN=dev/O=devs'; k certificate approve dev; k config set-credentials ...; ETCDCTL_API=3 etcdctl snapshot save /tmp/etcd.db ...",
        context: "Note: `etcd` backup/restore is no longer an explicitly named CKA competency after the Feb 2025 update, but it is fast to learn, candidates still encounter it, and understanding Raft quorum (`floor(N/2)+1`) is essential for production HA clusters.",
        verify: "Create a CSR-authenticated user with a working kubeconfig limited to one namespace, and verify an etcd snapshot status."
      },
      {
        id: "w6d4",
        cert: "CKA",
        domain: "Cluster Architecture",
        title: "Thu: kubeadm v1.37 cluster upgrade & node maintenance (drain/uncordon)",
        detail: "Execute exact minor-version upgrade sequence (e.g., `1.36.x -> 1.37.x`): control plane first, then drain → upgrade kubeadm/kubelet/kubectl → uncordon workers.",
        commands: "k drain <node> --ignore-daemonsets --delete-emptydir-data; apt-mark unhold kubeadm && apt-get install -y kubeadm='1.37.x-*' && apt-mark hold kubeadm; kubeadm upgrade plan; kubeadm upgrade apply v1.37.x; systemctl daemon-reload && systemctl restart kubelet; k uncordon <node>",
        context: "Never skip a minor version (upgrade one minor step at a time). Remember to update `/etc/apt/sources.list.d/kubernetes.list` to `/v1.37/` when crossing minor versions, and ALWAYS `uncordon` after restarting kubelet!",
        verify: "Execute the full control-plane + worker v1.37 upgrade sequence without leaving any node `SchedulingDisabled`."
      },
      {
        id: "w6d5",
        cert: "CKA",
        domain: "Cluster Architecture",
        title: "Fri: CRDs, Installing & Configuring Operators + crictl diagnostics",
        detail: "Install an Operator (e.g., via Helm or manifests), inspect its CRDs (`k explain`), create & troubleshoot Custom Resources, and inspect operator controller logs.",
        commands: "k get crd; k api-resources; k explain <custom-resource>.spec --recursive; k logs -n <operator-ns> deploy/<operator>",
        context: "The updated CKA syllabus requires not just inspecting CRDs, but **installing and configuring Operators** and troubleshooting why a Custom Resource fails to reconcile (check `k describe <cr>` + operator controller logs!).",
        verify: "Install an operator/CRD, apply a valid Custom Resource, and verify reconciliation via operator logs."
      },
      {
        id: "w6s",
        cert: "CKA",
        domain: "Troubleshooting",
        title: "Sat: Comprehensive control-plane & CSR recovery lab",
        detail: "Compound admin scenario: crashed `kube-apiserver` manifest + Node NotReady + CSR user RBAC + v1.37 worker upgrade.",
        commands: "crictl ps -a; crictl logs; journalctl -u kubelet; k auth can-i --as=dev",
        context: "Mirrors the highest-weight CKA domains (Troubleshooting 30% + Cluster Architecture 25% = 55% of the entire exam!).",
        verify: "Restore control plane, bring all nodes Ready on target version, and verify CSR user access."
      },
      {
        id: "w6u",
        cert: "CKA",
        domain: "Cluster Architecture",
        title: "Sun: CHECKPOINT #2 — Full CKA Exam Readiness & Killer.sh Simulation",
        detail: "Score >= 85% on the CKA Knowledge Test, complete all CKA Hands-On Drills, and run your Killer.sh CKA sessions before sitting CKA!",
        commands: "Run CKA Knowledge Test (>=85%) + all CKA Drills + Killer.sh CKA simulator",
        context: "**Exam Checkpoint #2:** Sit and pass **CKA** right after Week 6 — an active CKA is **strictly required** before you can sit CKS! (Remember: `-SINGLE` registrations do not include Killer.sh.)",
        verify: "Pass CKA Knowledge Test >= 85%, clear Weak Queue, and complete all CKA Hands-On Drills solo."
      }
    ]
  },
  {
    id: "w7",
    cert: "CKS",
    title: "Week 7: CKS Cluster Setup (15%), Cluster Hardening (15%) & System Hardening (10%)",
    goal: "Master RBAC/NodeRestriction, short-lived tokens, PSA restricted, AppArmor/Seccomp, kube-bench CIS, and Ingress TLS.",
    open: false,
    tasks: [
      {
        id: "w7d1",
        cert: "CKS",
        domain: "Cluster Hardening",
        title: "Mon: API request pipeline, RBAC auditing, NodeRestriction & API server hardening",
        detail: "Trace AuthN → AuthZ (`Node,RBAC`) → Admission (`NodeRestriction`), strip wildcard/cluster-admin bindings, and understand the `--anonymous-auth=false` `/livez` probe trap.",
        commands: "k auth can-i --list --as=system:serviceaccount:ns:sa; k get clusterrolebindings -o wide; grep -E 'authorization-mode|enable-admission-plugins' /etc/kubernetes/manifests/kube-apiserver.yaml",
        context: "`Node` is an **authorizer** (grants kubelets access to resources for their pods), while `NodeRestriction` is an **admission plugin** (restricts a kubelet to modifying ONLY its own Node and Pod objects). Caution: on kubeadm, `--anonymous-auth=false` causes `/livez`/`/readyz` probes to return 401 unless probe auth is adjusted!",
        verify: "Audit RBAC bindings, verify `NodeRestriction` is enabled, and prove least privilege via `k auth can-i`."
      },
      {
        id: "w7d2",
        cert: "CKS",
        domain: "Cluster Hardening",
        title: "Tue: ServiceAccount hardening, short-lived tokens (`kubectl create token`) & kubelet API",
        detail: "Disable default SA token automounting, mint short-lived bound tokens via `kubectl create token`, and harden `/var/lib/kubelet/config.yaml`.",
        commands: "k patch sa default -n app -p '{\"automountServiceAccountToken\": false}'; k create token app-sa -n app --duration=15m; cat /var/lib/kubelet/config.yaml",
        context: "Never create long-lived static Secret tokens unless forced — `kubectl create token` issues time-bounded, audience-scoped JWTs via the TokenRequest API. On kubelet, enforce `anonymous.enabled: false`, `authorization.mode: Webhook`, and `readOnlyPort: 0`.",
        verify: "Confirm pod has no mounted SA token, issue a 10m bound token, and verify kubelet rejects unauthenticated port 10250 calls."
      },
      {
        id: "w7d3",
        cert: "CKS",
        domain: "Minimize Microservice Vulnerabilities",
        title: "Wed: Pod Security Standards (PSS/PSA) & hardened securityContext",
        detail: "Enforce `restricted` Pod Security Admission labels on namespaces and remediate non-compliant workloads.",
        commands: "k label ns prod pod-security.kubernetes.io/enforce=restricted pod-security.kubernetes.io/warn=restricted --overwrite",
        context: "Built-in **Pod Security Admission (PSA)** replaces removed PodSecurityPolicy. `restricted` requires `runAsNonRoot: true`, `allowPrivilegeEscalation: false`, `capabilities.drop: [ALL]`, and `seccompProfile.type: RuntimeDefault` (or `Localhost`).",
        verify: "Label a namespace `enforce=restricted`, watch a root Pod get rejected, then harden its `securityContext` until admitted."
      },
      {
        id: "w7d4",
        cert: "CKS",
        domain: "System Hardening",
        title: "Thu: Kernel hardening — AppArmor (`/proc/1/attr/current`) & Seccomp profiles",
        detail: "Load custom AppArmor profiles on worker nodes, apply via native `securityContext.appArmorProfile`, verify via `/proc/1/attr/current`, and configure Seccomp.",
        commands: "apparmor_parser -q /etc/apparmor.d/deny-write; aa-status; k exec <pod> -- cat /proc/1/attr/current; ls /var/lib/kubelet/seccomp/profiles/",
        context: "AppArmor profiles must be loaded on EVERY worker node where the Pod can schedule. Always prove AppArmor is truly active by checking `cat /proc/1/attr/current` shows `<profile> (enforce)` — testing `touch` on a `readOnlyRootFilesystem: true` pod proves nothing because the RO filesystem blocks writes anyway!",
        verify: "Load an AppArmor profile on a worker, apply it to a Pod, and confirm `cat /proc/1/attr/current` prints `deny-write (enforce)`."
      },
      {
        id: "w7d5",
        cert: "CKS",
        domain: "Cluster Setup",
        title: "Fri: CIS Benchmarks (`kube-bench`), binary SHA512 & complete Ingress TLS + `curl --resolve`",
        detail: "Run `kube-bench` against master/node/etcd, remediate FAIL items safely, verify binary SHA512, write a complete Ingress TLS YAML, and test with `curl -k --resolve`.",
        commands: "kube-bench run --targets master,node; sha512sum /usr/bin/kubelet; k create secret tls app-tls --cert=tls.crt --key=tls.key; curl -kv --resolve app.example.com:443:<INGRESS_IP> https://app.example.com/",
        context: "Cluster Setup is **15%** of CKS! Testing Ingress HTTPS with `curl -k --resolve host:443:<ip> https://host/` verifies SNI + TLS certificate + Host header routing cleanly without touching `/etc/hosts`.",
        verify: "Remediate 3 `kube-bench` FAILs to PASS and prove Ingress HTTPS termination with `curl -k --resolve`."
      },
      {
        id: "w7s",
        cert: "CKS",
        domain: "Cluster Setup",
        title: "Sat: Comprehensive CKS hardening lab",
        detail: "Compound scenario: remediate kube-bench failures + enforce PSA restricted + verify AppArmor via `/proc/1/attr/current` + block metadata API (`169.254.169.254`).",
        commands: "kube-bench; aa-status; k get ns --show-labels; k get netpol -A",
        context: "Cloud metadata API (`169.254.169.254/32`) leaks node IAM credentials on SSRF — block it with an Egress NetworkPolicy `ipBlock.except: [169.254.169.254/32]`.",
        verify: "All hardening checks pass and cluster remains healthy."
      },
      {
        id: "w7u",
        cert: "CKS",
        domain: "Cluster Hardening",
        title: "Sun: Timed mini mock #7 (Cluster Setup, Hardening & System Hardening)",
        detail: "75-minute CKS sprint covering RBAC, NodeRestriction, PSA, AppArmor/Seccomp, Ingress TLS, and CIS benchmarks.",
        commands: "Complete CKS Hardening Hands-On Drills + CKS Knowledge Test",
        context: "Back up `/etc/kubernetes/manifests/kube-apiserver.yaml` to `/root/backup/` before EVERY control-plane edit.",
        verify: "Zero unintended API server downtime and >= 80% on CKS hardening quiz items."
      }
    ]
  },
  {
    id: "w8",
    cert: "CKS",
    title: "Week 8: Microservice Isolation (etcd Encryption, CiliumNetworkPolicy, Istio v1, Sandboxing)",
    goal: "Master recommended etcd encryption providers, CiliumNetworkPolicy & eBPF encryption, Istio v1 STRICT mTLS, gVisor, and CEL guardrails.",
    open: false,
    tasks: [
      {
        id: "w8d1",
        cert: "CKS",
        domain: "Minimize Microservice Vulnerabilities",
        title: "Mon: Encrypting Secrets at rest (`kms` v2, `secretbox`, `aesgcm` vs `aescbc`)",
        detail: "Create `EncryptionConfiguration` using recommended providers (`kms` v2 or `secretbox`; `aesgcm` only with automated key rotation; `aescbc` is weak), mount into apiserver, and re-encrypt existing secrets.",
        commands: "head -c 32 /dev/urandom | base64; k get secrets -A -o json | k replace -f -; ETCDCTL_API=3 etcdctl get /registry/secrets/default/mysecret --endpoints=https://127.0.0.1:2379 --cacert=... --cert=... --key=... | hexdump -C",
        context: "Kubernetes docs rank `kms` v2 strongest, call `aescbc` weak (padding oracle attacks), and say `aesgcm` is not recommended unless an automated key rotation scheme is in place (keys must rotate every 200,000 writes). Locally, prefer `secretbox` — but on the exam use exactly the provider the task names. First provider encrypts new writes; `identity: {}` goes LAST as read fallback.",
        verify: "Prove a secret in etcd starts with `k8s:enc:secretbox:v1:` (or `aesgcm`/`aescbc`) instead of plaintext."
      },
      {
        id: "w8d2",
        cert: "CKS",
        domain: "Cluster Setup",
        title: "Tue: CiliumNetworkPolicy, Cilium eBPF Encryption & Istio (`security.istio.io/v1`) STRICT mTLS",
        detail: "Write L3/L4/L7 `CiliumNetworkPolicy` manifests, check `cilium encryption status` / `cilium-dbg encrypt status`, and enforce Istio `PeerAuthentication` (`security.istio.io/v1`).",
        commands: "cilium status; cilium encryption status; k -n kube-system exec ds/cilium -- cilium-dbg encrypt status; k get ciliumnetworkpolicy,peerauthentication -A",
        context: "Both `docs.cilium.io` and `istio.io/latest/docs` are **allowed** during CKS! Know the exact CLI difference: Cilium CLI uses `cilium encryption status`, while inside the agent pod it is `cilium-dbg encrypt status`. Istio `PeerAuthentication` uses GA `apiVersion: security.istio.io/v1`.",
        verify: "Author a `CiliumNetworkPolicy` (L4 + L7 HTTP path) and an Istio `security.istio.io/v1` `PeerAuthentication` (`STRICT`)."
      },
      {
        id: "w8d3",
        cert: "CKS",
        domain: "Minimize Microservice Vulnerabilities",
        title: "Wed: RuntimeClass & workload sandboxing (gVisor / Kata)",
        detail: "Create a `RuntimeClass` (`handler: runsc` or `kata`), schedule untrusted pods with `runtimeClassName`, and verify kernel isolation.",
        commands: "k get runtimeclass; k exec <sandboxed-pod> -- dmesg | grep -i gvisor",
        context: "Standard containers share the host Linux kernel directly. gVisor (`runsc`) intercepts syscalls in a user-space kernel; Kata isolates pods in lightweight microVMs.",
        verify: "Create a `RuntimeClass` for `runsc`, deploy a Pod using it, and confirm the sandboxed runtime."
      },
      {
        id: "w8d4",
        cert: "CKS",
        domain: "Minimize Microservice Vulnerabilities",
        title: "Thu: Admission guardrails — `ValidatingAdmissionPolicy` (CEL) for allowed registries",
        detail: "Write a complete Kubernetes-native `ValidatingAdmissionPolicy` + `ValidatingAdmissionPolicyBinding` enforcing an allowed container image registry prefix.",
        commands: "k get validatingadmissionpolicy,validatingadmissionpolicybinding; k explain validatingadmissionpolicy.spec.validations",
        context: "`ValidatingAdmissionPolicy` (GA) evaluates CEL expressions directly inside `kube-apiserver` — ideal for enforcing allowed registries, banning `:latest`, or requiring `runAsNonRoot` without external webhook infrastructure.",
        verify: "Apply a CEL policy rejecting images outside `registry.internal/` and verify a Docker Hub Pod is denied."
      },
      {
        id: "w8d5",
        cert: "CKS",
        domain: "System Hardening",
        title: "Fri: Minimizing host OS footprint & node attack surface",
        detail: "Audit listening sockets, disable unnecessary systemd services, remove unneeded packages, and tighten host firewalls.",
        commands: "ss -tulpn; systemctl list-unit-files --state=enabled; dpkg -l / rpm -qa; ufw status numbered",
        context: "System Hardening is 10% of CKS — removing unused daemons, compilers, and exposed host ports shrinks post-compromise blast radius.",
        verify: "Identify and disable an unnecessary listening service and confirm its port is closed."
      },
      {
        id: "w8s",
        cert: "CKS",
        domain: "Minimize Microservice Vulnerabilities",
        title: "Sat: Comprehensive microservice security lab",
        detail: "Enable etcd encryption at rest + write `CiliumNetworkPolicy` + Istio v1 `STRICT` mTLS + `ValidatingAdmissionPolicy` registry allowlist.",
        commands: "etcdctl get /registry/secrets/...; k get cnp,peerauthentication,validatingadmissionpolicy -A",
        context: "Defense-in-depth layers isolation so breaking one layer never exposes secrets, peer traffic, or unapproved registries.",
        verify: "Verify encrypted etcd ciphertext, Cilium policy, strict mTLS, and CEL registry rejection."
      },
      {
        id: "w8u",
        cert: "CKS",
        domain: "Minimize Microservice Vulnerabilities",
        title: "Sun: Timed mini mock #8 (Microservice Security)",
        detail: "75-minute CKS drill focused on etcd encryption, Cilium, Istio v1, and CEL admission policies.",
        commands: "Complete etcd Encryption & Cilium/VAP Hands-On Drills",
        context: "Rehearse editing `kube-apiserver.yaml` volumeMounts accurately on the first try.",
        verify: "Zero apiserver boot errors and verified ciphertext in etcd."
      }
    ]
  },
  {
    id: "w9",
    cert: "CKS",
    title: "Week 9: CKS Supply Chain (bom/Trivy/cosign/Webhook), Falco, Audit & CKS Checkpoint",
    goal: "Master the 40% combined CKS weight of Supply Chain Security (20%) + Monitoring, Logging & Runtime (20%) and hit CKS Readiness.",
    open: false,
    tasks: [
      {
        id: "w9d1",
        cert: "CKS",
        domain: "Supply Chain Security",
        title: "Mon: Trivy CVE auditing (CLI --help!), `bom` CLI SBOMs & `cosign` signing/verification",
        detail: "Audit running pods with Trivy, delete pods with CRITICAL CVEs, generate SPDX SBOMs with `bom` (docs allowed!) & Trivy, and sign/verify images with `cosign`.",
        commands: "trivy image --help; trivy image --severity CRITICAL --quiet <img >; bom generate --image <img > --output sbom.spdx; cosign verify --key cosign.pub <img@sha256:...>",
        context: "**Exam Rule:** Trivy web docs are **NOT** allowed in CKS (use `trivy --help` or memorize flags!), whereas `bom` CLI docs (`kubernetes-sigs.github.io/bom/cli-reference/`) **ARE** allowed! Always inspect both `containers` AND `initContainers` when auditing pod images.",
        verify: "Identify & delete CRITICAL-CVE pods in a namespace, generate an SPDX SBOM of the approved image via `bom` + Trivy, and verify a `cosign` signature."
      },
      {
        id: "w9d2",
        cert: "CKS",
        domain: "Supply Chain Security",
        title: "Tue: Hardened Multi-Stage Distroless Dockerfiles (Before/After) & Static Analysis",
        detail: "Refactor a vulnerable root Ubuntu Dockerfile into a hardened multi-stage distroless non-root digest-pinned build, and lint manifests with `trivy config` / `kubesec`.",
        commands: "trivy config ./manifests/; kubesec scan pod.yaml; kube-linter lint ./manifests/",
        context: "Distroless bases strip `/bin/sh`, `apt`/`apk`, and `curl`, crushing CVE count and post-exploitation options. Pin base images by `@sha256:...` digest, set a numeric non-root `USER 65532:65532`, and keep `readOnlyRootFilesystem: true`.",
        verify: "Convert a bloated root Dockerfile to multi-stage distroless + non-root USER and achieve a clean `trivy config` / `kubesec` score."
      },
      {
        id: "w9d3",
        cert: "CKS",
        domain: "Supply Chain Security",
        title: "Wed: `ImagePolicyWebhook` admission controller (fail-closed)",
        detail: "Wire up `ImagePolicyWebhook`: `AdmissionConfiguration` (`defaultAllow: false`), webhook kubeconfig, apiserver flags & hostPath mount.",
        commands: "--enable-admission-plugins=NodeRestriction,ImagePolicyWebhook --admission-control-config-file=/etc/kubernetes/epconfig/admission_config.json",
        context: "Set `defaultAllow: false` for **implicit deny (fail-closed)** when the external image scanner backend is unreachable. Always mount `/etc/kubernetes/epconfig` into `kube-apiserver.yaml` (`volume` + `volumeMount`).",
        verify: "Enable `ImagePolicyWebhook` with `defaultAllow: false` and confirm unauthorized images are rejected."
      },
      {
        id: "w9d4",
        cert: "CKS",
        domain: "Monitoring, Logging & Runtime",
        title: "Thu: Modern Falco (`falco-modern-bpf`, `override:` syntax & custom rules)",
        detail: "Inspect Falco service (`falco` or `falco-modern-bpf`), override existing rules cleanly using modern `override:` blocks in `/etc/falco/falco_rules.local.yaml`, and validate.",
        commands: "systemctl list-units '*falco*'; journalctl -u falco-modern-bpf -n 50 --no-pager; falco -V /etc/falco/falco_rules.local.yaml",
        context: "Modern Falco often runs under the `falco-modern-bpf.service` systemd unit (check `systemctl list-units '*falco*'`) and supports clean `override: { output: replace, priority: replace }` syntax in `falco_rules.local.yaml` so you don't duplicate entire default conditions!",
        verify: "Override a default rule's `output` format using `override:` in `falco_rules.local.yaml`, validate with `falco -V`, and verify alerts."
      },
      {
        id: "w9d5",
        cert: "CKS",
        domain: "Monitoring, Logging & Runtime",
        title: "Fri: Kubernetes API Audit Logging & live container forensics",
        detail: "Author a top-down `AuditPolicy` (secrets at `Metadata`, pods/deployments in `prod` at `RequestResponse`), mount policy + writable log dir, and trace rogue PIDs.",
        commands: "--audit-policy-file=/etc/kubernetes/audit/policy.yaml --audit-log-path=/var/log/kubernetes/audit/audit.log --audit-log-maxage=30 --audit-log-maxbackup=10 --audit-log-maxsize=100",
        context: "Audit rules evaluate **top-to-bottom (first match wins)**. Put `secrets` at `Metadata` ABOVE catch-all rules so secret values never leak into audit logs, and mount the audit log directory with `readOnly: false`!",
        verify: "Enable API audit logging, trigger Secret + Deployment + Pod API calls, and confirm matching JSON entries in `audit.log`."
      },
      {
        id: "w9s",
        cert: "CKS",
        domain: "Monitoring, Logging & Runtime",
        title: "Sat: Comprehensive CKS incident response & supply-chain lab",
        detail: "Detect rogue pod via Falco → trace PID via `crictl` & `/proc` → isolate/delete → scan & remove CRITICAL-CVE pods via Trivy → generate SBOM via `bom` → verify Audit log.",
        commands: "journalctl -u falco-modern-bpf; crictl inspect <cid>; trivy image; bom generate; tail -f /var/log/kubernetes/audit/audit.log",
        context: "Combines runtime forensics, supply-chain scanning, and API audit visibility into one full incident-response drill.",
        verify: "Contain the rogue workload, remove vulnerable pods, export SBOM, and confirm audit log capture."
      },
      {
        id: "w9u",
        cert: "CKS",
        domain: "Supply Chain Security",
        title: "Sun: CHECKPOINT #3 — Full CKS Exam Readiness & Killer.sh Simulation",
        detail: "Score >= 85% on the CKS Knowledge Test, complete all CKS Hands-On Drills, and run your Killer.sh CKS sessions before sitting CKS!",
        commands: "Run CKS Knowledge Test (>=85%) + all CKS Drills + Killer.sh CKS simulator",
        context: "**Exam Checkpoint #3:** Assuming you already passed CKA after Week 6, run Killer.sh CKS 3–5 days before exam day (included with standard registrations; excluded on `-SINGLE`).",
        verify: "Score >= 85% on CKS quiz pool, zero Weak Queue items, and finish all CKS drills cleanly."
      }
    ]
  },
  {
    id: "w10",
    cert: "CKA",
    title: "Week 10: Beyond the Exam — Production Internals, Home-Lab Mastery & Weak-Topic Repair",
    goal: "Deepen true architectural mastery across Linux kernel primitives, Kubernetes internals, and cross-stack troubleshooting.",
    open: false,
    tasks: [
      {
        id: "w10d1",
        cert: "LFCS",
        domain: "Operations Deployment",
        title: "Mon: Weak-topic repair sprint #1 (Radar driven)",
        detail: "Run 'Test weak topics' and drill your top 2 missed domains in Playbooks & Hands-On Drills until Weak Queue hits 0.",
        commands: "Use Weak Topics Radar + Spaced-Repetition Mistake Log",
        context: "Options in the Knowledge Test are shuffled every run — clearing your Weak Queue proves real conceptual retention, not pattern guessing.",
        verify: "Empty your Weak Topics queue and advance active Mistake Log entries."
      },
      {
        id: "w10d2",
        cert: "CKA",
        domain: "Services & Networking",
        title: "Tue: Build & break a 3-VM kubeadm v1.37 cluster from scratch",
        detail: "Spin up 3 Linux VMs (1 CP + 2 workers), prep OS + containerd `SystemdCgroup`, run `kubeadm init`, install Cilium/Calico CNI, snapshot VMs, then intentionally break & recover.",
        commands: "kubeadm init; kubeadm join; cilium install; snapshot VMs before breaking kubelet/apiserver/etcd",
        context: "Building a cluster from bare Linux teaches more in one afternoon than a week of managed cloud clicks — you see exactly how systemd, containerd, kubelet, static pods, PKI, and CNI interlock.",
        verify: "Bootstrap a healthy 3-node v1.37 cluster, break kubelet + apiserver + DNS, and recover all three."
      },
      {
        id: "w10d3",
        cert: "CKS",
        domain: "Supply Chain Security",
        title: "Wed: End-to-end API Request Pipeline & CKS speed sprint",
        detail: "Rehearse every stage of the API pipeline (CSR AuthN → RBAC/Node AuthZ → PSA/NodeRestriction/VAP/ImagePolicyWebhook → secretbox/kms encryption → Audit log).",
        commands: "Review Beyond the Exam: API Pipeline + run CKS drills without hints",
        context: "Seeing all CKS controls as stages on one single API server pipeline turns 20 isolated tools into one coherent mental model.",
        verify: "Configure Audit Logging + ValidatingAdmissionPolicy + etcd Encryption with zero syntax errors."
      },
      {
        id: "w10d4",
        cert: "LFCS",
        domain: "Storage",
        title: "Thu: Linux kernel under Kubernetes deep dive (namespaces, cgroups v2, KUBE-SVC)",
        detail: "Inspect live Pod namespaces (`lsns`), cgroups v2 (`memory.max`, `cpu.max` under `/sys/fs/cgroup/kubepods.slice`), and `iptables-save -t nat | grep KUBE-SVC` on a worker node.",
        commands: "lsns; cat /sys/fs/cgroup/kubepods.slice/.../memory.max; iptables-save -t nat | grep -A 5 KUBE-SVC",
        context: "Connecting Linux primitives directly to Kubernetes behavior is what separates a certified test-taker from a senior platform engineer.",
        verify: "Locate a running container's PID, cgroup memory limit file, and Service `KUBE-SVC` chain on a worker node."
      },
      {
        id: "w10d5",
        cert: "CKA",
        domain: "Services & Networking",
        title: "Fri: Gateway API production deep dive (after the ingress-nginx retirement)",
        detail: "Practice TLS termination, cross-namespace `ReferenceGrant`, header/path rewrite filters, and canary traffic splits in Gateway API.",
        commands: "k get gatewayclass,gateway,httproute,referencegrant -A",
        context: "With community `ingress-nginx` retired since March 2026, deep Gateway API fluency future-proofs both your exam score and production architecture. Try `ingress2gateway` (kubernetes-sigs) to convert real Ingress objects, and add an HTTP→HTTPS `RequestRedirect` route.",
        verify: "Route HTTPS traffic with a `Gateway` TLS listener + `HTTPRoute` rewrite filter + weighted canary split."
      },
      {
        id: "w10s",
        cert: "CKS",
        domain: "Cluster Setup",
        title: "Sat: Full cross-stack incident capstone (Linux → K8s → Security)",
        detail: "Compound scenario: fix host disk/systemd/firewall (keeping 8080/4505/4506 open!) → repair kubelet & CNI → harden RBAC/PSA/CiliumNetworkPolicy → verify with `kube-bench` & Falco.",
        commands: "End-to-end LFCS + CKA + CKS verification",
        context: "Tests your ability to move fluidly between Linux OS internals, Kubernetes cluster administration, and cloud-native security.",
        verify: "Complete full-stack recovery and hardening with zero warnings."
      },
      {
        id: "w10u",
        cert: "CKA",
        domain: "Cluster Architecture",
        title: "Sun: Final Mastery Audit (All 105 Questions & Exam-Day Rules Check)",
        detail: "Run randomized 20-question tests across LFCS, CKA, and CKS (>= 90%), clear remaining Mistake Log entries, and double-check `docs.linuxfoundation.org` allowed resources.",
        commands: "20-question randomized tests (options shuffled!) + Mistake Log final pass",
        context: "Remember exam-day fundamentals: `ssh <host>` per task infobox → solve & verify → `exit` back to `base` (never reboot `base`), no personal notes/cheatsheets/bookmarks, and never block LFCS ports 8080/4505/4506.",
        verify: "Score >= 90% across all three tracks with zero unreviewed mistakes."
      }
    ]
  }
];
