window.EXAM_DATA = window.EXAM_DATA || {};

window.EXAM_DATA.blueprints = [
  {
    id: "LFCS",
    name: "Linux Foundation Certified System Administrator",
    shortName: "LFCS",
    tagline: "Distribution-agnostic Linux administration, storage, networking, and security under live terminal pressure.",
    format: "100% Performance-Based (Live Terminal)",
    duration: "120 minutes",
    passingScore: "67%",
    validity: "2 years",
    prereqs: "None (Recommended first certification — builds Linux speed needed for CKA & CKS node triage)",
    allowedResources: [
      { label: "Local man pages & /usr/share/doc", url: "https://man7.org/linux/man-pages/", note: "NO external internet/browser docs allowed in LFCS — use local man, man -k, --help, and /usr/share/doc inside the terminal" },
      { label: "Official LF Allowed Resources Policy", url: "https://docs.linuxfoundation.org/tc-docs/certification/certification-resources-allowed", note: "Check latest official LFCS rules before exam day" }
    ],
    domains: [
      {
        name: "Operations Deployment",
        weight: 25,
        topics: [
          "Configure kernel parameters at runtime (sysctl -w) and persistently (/etc/sysctl.d/*.conf)",
          "Manage systemd units, targets, drop-in overrides, timers, and journald persistence",
          "Schedule tasks with cron (/etc/crontab, crontab -e), anacron, and at",
          "Manage software repositories and packages (apt/dpkg or dnf/rpm)",
          "Create and manage containers (podman/docker) and virtual machines (libvirt/virsh)",
          "Configure and troubleshoot Mandatory Access Control (SELinux contexts/booleans or AppArmor profiles)"
        ]
      },
      {
        name: "Networking",
        weight: 25,
        topics: [
          "Configure IPv4/IPv6 addresses, static routes, bridges, and bonding (ip, nmcli, netplan)",
          "Configure hostname resolution (/etc/hosts, /etc/resolv.conf, systemd-resolved, dig/nslookup)",
          "Configure packet filtering, port redirection, and NAT (iptables, nftables, firewalld, ufw)",
          "Configure and harden OpenSSH server & client (/etc/ssh/sshd_config, keys, port forwarding)",
          "Configure time synchronization (chrony / systemd-timesyncd)",
          "Configure reverse proxies and basic load balancing (nginx / haproxy)"
        ]
      },
      {
        name: "Storage",
        weight: 20,
        topics: [
          "Create/resize partitions (fdisk, parted, gdisk) and filesystems (mkfs.ext4, mkfs.xfs)",
          "Manage LVM: Physical Volumes (pvcreate), Volume Groups (vgcreate/vgextend), Logical Volumes (lvcreate/lvextend -r)",
          "Configure persistent mounts via UUID in /etc/fstab and validate safely with mount -a / findmnt --verify",
          "Create and manage swap partitions/files (mkswap, swapon, /etc/fstab)",
          "Configure and mount network filesystems (NFS exports, showmount, autofs) and troubleshoot inode/disk exhaustion",
          "Monitor storage I/O performance (iostat, iotop, lsblk, blkid)"
        ]
      },
      {
        name: "Essential Commands",
        weight: 20,
        topics: [
          "Text processing & pipelines: grep -E, sed, awk, cut, sort, uniq, xargs, tee, redirection (2>&1)",
          "File search & archives: find (-name, -type, -size, -perm, -mtime, -exec), tar (czf/cjf/cJf/xvf), rsync",
          "Basic Git operations: clone, status, add, commit, branch, checkout, merge, log, diff",
          "SSL/TLS certificate generation and inspection with openssl (CSR, self-signed, x509 -dates -subject)",
          "Process & performance diagnostics: ps, top/htop, nice/renice, kill/pkill, vmstat, free, uptime, lsof"
        ]
      },
      {
        name: "Users and Groups",
        weight: 10,
        topics: [
          "Manage local users & groups (useradd, usermod, groupadd, passwd, chage, /etc/skel)",
          "Configure sudo privileges safely with visudo and /etc/sudoers.d/ drop-ins",
          "Set standard permissions, special bits (SUID 4, SGID 2, Sticky 1), umask, and POSIX ACLs (setfacl/getfacl)",
          "Configure user resource limits (/etc/security/limits.conf, ulimit) and shell profiles (/etc/profile.d/)",
          "Understand PAM authentication flow and LDAP/SSSD integration basics"
        ]
      }
    ],
    examTips: [
      "Always verify persistence across reboot: test /etc/fstab with `mount -a` BEFORE finishing (a bad fstab breaks boot!), and put sysctl settings in `/etc/sysctl.d/*.conf` + run `sysctl --system`.",
      "Never edit `/etc/sudoers` directly with vim — always use `visudo -f /etc/sudoers.d/<name>` so syntax errors don't lock you out.",
      "Before restarting `sshd`, run `sshd -t` to validate syntax and keep a second terminal open so you never lock yourself out.",
      "Use `lvextend -r -L +2G /dev/vg/lv` (`-r` automatically resizes ext4 or xfs filesystems in one step — zero risk of forgetting `resize2fs`/`xfs_growfs`)."
    ]
  },
  {
    id: "CKA",
    name: "Certified Kubernetes Administrator",
    shortName: "CKA",
    tagline: "Cluster lifecycle, troubleshooting, networking (Gateway API + Ingress + NetPol), Helm/Kustomize, CRDs, and autoscaling.",
    format: "100% Performance-Based (15–20 Live Cluster Tasks)",
    duration: "120 minutes",
    passingScore: "66%",
    validity: "2 years",
    prereqs: "Strong Linux CLI & networking fundamentals (LFCS skills directly accelerate the 30% Troubleshooting domain)",
    allowedResources: [
      { label: "Kubernetes Official Docs", url: "https://kubernetes.io/docs/", note: "Primary allowed exam reference — know where YAML templates live" },
      { label: "Helm Official Docs", url: "https://helm.sh/docs/", note: "Allowed in CKA for Helm install/upgrade/template tasks" },
      { label: "Kubernetes Gateway API Docs", url: "https://gateway-api.sigs.k8s.io/", note: "Allowed in CKA for GatewayClass, Gateway, and HTTPRoute" },
      { label: "Kubernetes Blog", url: "https://kubernetes.io/blog/", note: "Permitted during exam" }
    ],
    domains: [
      {
        name: "Troubleshooting",
        weight: 30,
        topics: [
          "Evaluate cluster and node logging (journalctl -u kubelet, /var/log/pods, crictl logs)",
          "Diagnose broken control plane static pods (/etc/kubernetes/manifests/*.yaml) & certificate issues",
          "Fix Node NotReady (kubelet service, kubelet config.yaml, containerd runtime, disk/memory pressure)",
          "Troubleshoot application failures (CrashLoopBackOff, ImagePullBackOff, OOMKilled, probe failures, Pending pods)",
          "Troubleshoot Services, CoreDNS resolution, Endpoints/EndpointSlices, Ingress, Gateway API, and CNI networking",
          "Monitor cluster and pod resource usage (kubectl top nodes/pods, Metrics Server diagnostics)"
        ]
      },
      {
        name: "Cluster Architecture, Installation & Configuration",
        weight: 25,
        topics: [
          "Manage Role-Based Access Control (RBAC): Roles, ClusterRoles, Bindings, ServiceAccounts, kubectl auth can-i",
          "Install & configure clusters using kubeadm; join worker/control-plane nodes; prepare OS prerequisites (sysctl, swap, containerd)",
          "Upgrade Kubernetes clusters safely with kubeadm (control plane first, then drain/upgrade/uncordon workers)",
          "Implement etcd backup (etcdctl snapshot save) and disaster recovery restore (etcdutl/etcdctl snapshot restore)",
          "Use Helm (repo, install, upgrade, values, rollback, uninstall) and Kustomize (kubectl apply -k, bases, overlays, patches)",
          "Understand and inspect CRDs (CustomResourceDefinitions), Custom Resources, and Operators"
        ]
      },
      {
        name: "Services & Networking",
        weight: 20,
        topics: [
          "Understand cluster networking model and install/troubleshoot CNI plugins (Calico, Flannel, Cilium)",
          "Create and debug Services: ClusterIP, NodePort, LoadBalancer, Headless Services, and ExternalName",
          "Configure Ingress resources (host/path routing, IngressClass, TLS) AND Gateway API (GatewayClass, Gateway, HTTPRoute)",
          "Configure and troubleshoot CoreDNS and pod DNS behavior (/etc/resolv.conf, ndots)",
          "Implement and debug NetworkPolicies (default-deny, namespaceSelector, podSelector, ipBlock, DNS egress)"
        ]
      },
      {
        name: "Workloads & Scheduling",
        weight: 15,
        topics: [
          "Manage Deployments, rolling updates, maxSurge/maxUnavailable, pause/resume, and rollbacks",
          "Configure ConfigMaps, Secrets, environment variables, volume mounts, and multi-container patterns (init/sidecar)",
          "Configure HorizontalPodAutoscaler (HPA v2), resource requests/limits, LimitRanges, and ResourceQuotas",
          "Control scheduling: nodeSelector, nodeName, taints & tolerations, node/pod affinity & anti-affinity, DaemonSets, Static Pods",
          "Manage StatefulSets (volumeClaimTemplates, stable DNS), Jobs, CronJobs, and PodDisruptionBudgets"
        ]
      },
      {
        name: "Storage",
        weight: 10,
        topics: [
          "Configure StorageClasses (provisioner, reclaimPolicy, volumeBindingMode: WaitForFirstConsumer, allowVolumeExpansion)",
          "Create and bind PersistentVolumes (PV) and PersistentVolumeClaims (PVC) matching capacity, accessModes, and storageClassName",
          "Understand volume types (emptyDir, hostPath, projected, configMap, secret, CSI) and dynamic vs static provisioning",
          "Expand PVCs and troubleshoot stuck Pending PVCs or Terminating PVs (finalizers)"
        ]
      }
    ],
    examTips: [
      "ALWAYS run the provided `kubectl config use-context <ctx>` command at the top of EVERY question — working in the wrong cluster context gives 0 points.",
      "Spend the first 60 seconds setting up `alias k=kubectl`, `export do='--dry-run=client -o yaml'`, and `~/.vimrc` (`set ts=2 sw=2 et`). Never write YAML from scratch when `k create ... $do > file.yaml` generates 80% of it!",
      "Use `kubectl explain <resource>.<field> --recursive` right in the terminal instead of losing minutes hunting through browser tabs.",
      "Flag any question taking over 7 minutes and move on. High-weight troubleshooting tasks (8–13% each) are worth far more than getting stuck on a 4% question."
    ]
  },
  {
    id: "CKS",
    name: "Certified Kubernetes Security Specialist",
    shortName: "CKS",
    tagline: "Hardening clusters, hosts, microservices, software supply chains (SBOM/Trivy/ImagePolicyWebhook), and runtime threat detection (Falco/Audit).",
    format: "100% Performance-Based (15–16 Security & Hardening Tasks)",
    duration: "120 minutes",
    passingScore: "67%",
    validity: "2 years",
    prereqs: "Active CKA certification is REQUIRED before sitting CKS. Strong Linux security & K8s control-plane mastery essential.",
    allowedResources: [
      { label: "Kubernetes Official Docs & Cheat Sheet", url: "https://kubernetes.io/docs/reference/kubectl/quick-reference/", note: "Official kubectl Quick Reference / Cheat Sheet IS inside kubernetes.io/docs and allowed!" },
      { label: "Kubernetes Blog", url: "https://kubernetes.io/blog/", note: "Permitted inside PSI VM browser" },
      { label: "Falco Official Docs", url: "https://falco.org/docs/", note: "Allowed in CKS for Falco rules, macros, and fields" },
      { label: "Cilium & Istio Official Docs", url: "https://docs.cilium.io/", note: "Both docs.cilium.io and istio.io/latest/docs are allowed in CKS" },
      { label: "etcd, NGINX Ingress & bom Docs", url: "https://etcd.io/docs/", note: "etcd.io/docs, kubernetes-sigs.github.io/bom/cli-reference, and ingress-nginx docs are allowed" },
      { label: "Official LF Allowed Resources Policy", url: "https://docs.linuxfoundation.org/tc-docs/certification/certification-resources-allowed", note: "Always verify the exact current list before exam day (no personal notes/cheatsheets/bookmarks)" }
    ],
    domains: [
      {
        name: "Minimize Microservice Vulnerabilities",
        weight: 20,
        topics: [
          "Configure Pod Security Standards (PSS) via namespace Pod Security Admission labels (enforce/audit/warn: restricted/baseline)",
          "Harden container securityContext: runAsNonRoot, readOnlyRootFilesystem, allowPrivilegeEscalation: false, drop ALL capabilities",
          "Encrypt Kubernetes Secrets at rest in etcd (EncryptionConfiguration, aescbc, --encryption-provider-config, re-encrypting existing secrets)",
          "Use RuntimeClass & OS-level sandboxing (gVisor runsc / Kata Containers) for untrusted workloads",
          "Implement Pod-to-Pod encryption using Cilium eBPF (WireGuard/IPsec) and mTLS using Istio PeerAuthentication (STRICT)",
          "Enforce policy guardrails with ValidatingAdmissionPolicy (CEL) or OPA Gatekeeper"
        ]
      },
      {
        name: "Supply Chain Security",
        weight: 20,
        topics: [
          "Minimize base image footprint (distroless, alpine, multi-stage builds, non-root USER, pinning by SHA256 digest)",
          "Scan images and manifests for CVEs using Trivy (trivy image --severity HIGH,CRITICAL)",
          "Generate, inspect, and analyze Software Bill of Materials (SBOMs) in SPDX / CycloneDX formats (trivy image --format spdx-json, bom)",
          "Sign and verify container images/artifacts (cosign, digest pinning)",
          "Configure ImagePolicyWebhook admission controller (AdmissionConfiguration, defaultAllow: false, kubeconfig, apiserver mount + flags)",
          "Perform static analysis on Dockerfiles and Kubernetes YAML (kubesec, trivy config, kube-linter)"
        ]
      },
      {
        name: "Monitoring, Logging, and Runtime Security",
        weight: 20,
        topics: [
          "Detect runtime threats using Falco: inspect logs, filter alerts, write/override rules in /etc/falco/falco_rules.local.yaml",
          "Configure Kubernetes API Audit Logging (AuditPolicy rules, stages, levels, --audit-policy-file, --audit-log-path, log rotation, hostPath volumeMount)",
          "Investigate anomalous containers & processes: crictl ps/inspect, /proc/<pid>/cmdline, strace, ss, lsof, isolating/deleting compromised pods",
          "Ensure immutability of containers at runtime (readOnlyRootFilesystem, emptyDir for /tmp, removing shells/package managers)"
        ]
      },
      {
        name: "Cluster Hardening",
        weight: 15,
        topics: [
          "Restrict access to Kubernetes API (--anonymous-auth=false, --authorization-mode=Node,RBAC, removing insecure ports/bindings)",
          "Audit and minimize RBAC permissions (eliminate cluster-admin bindings, wildcard verbs/resources, secrets read access)",
          "Harden ServiceAccounts (automountServiceAccountToken: false, dedicated SAs per workload, short-lived bound tokens)",
          "Restrict access to kubelet API (readOnlyPort: 0, anonymous.enabled: false, webhook authorization)",
          "Upgrade clusters safely to patch CVEs while maintaining control-plane availability"
        ]
      },
      {
        name: "System Hardening",
        weight: 15,
        topics: [
          "Minimize host OS footprint: identify and disable unnecessary systemd services, remove unused packages, close open ports",
          "Restrict kernel attack surface via AppArmor (apparmor_parser -q, aa-status, securityContext.appArmorProfile) and Seccomp (RuntimeDefault, Localhost)",
          "Configure host-level firewalls (ufw/iptables) and kernel hardening sysctl parameters",
          "Reduce IAM/host privilege exposure (avoid hostPID, hostNetwork, hostIPC, hostPath mounts)"
        ]
      },
      {
        name: "Cluster Setup",
        weight: 10,
        topics: [
          "Run CIS Kubernetes Benchmark audits with kube-bench (master & node targets) and remediate FAIL items in apiserver, etcd, kubelet, controller-manager",
          "Configure Ingress with TLS termination (kubernetes.io/tls Secret, spec.tls)",
          "Restrict access to node metadata endpoints (169.254.169.254/32) using egress NetworkPolicies",
          "Verify platform binary integrity with sha512sum against official Kubernetes release hashes"
        ]
      }
    ],
    examTips: [
      "ALWAYS back up `/etc/kubernetes/manifests/kube-apiserver.yaml` to `/root/backup/` BEFORE editing it! One bad flag or missing volumeMount takes down the entire API server.",
      "When editing `kube-apiserver.yaml` to add files (AuditPolicy, EncryptionConfiguration, AdmissionConfiguration), you MUST add BOTH the `volume` (hostPath) AND the `volumeMount` — not just the CLI flag!",
      "If `kube-apiserver` fails to restart after editing, inspect it directly via `crictl ps -a | grep kube-apiserver` and `crictl logs <container-id>` (since `kubectl` won't work while API server is down).",
      "For Falco tasks, always put custom/overridden rules in `/etc/falco/falco_rules.local.yaml` (never overwrite default rules unless instructed) and validate with `falco -V /etc/falco/falco_rules.local.yaml`."
    ]
  }
];

window.EXAM_DATA.speedToolkit = [
  {
    title: "CKA & CKS First-60-Seconds Shell Setup",
    cert: "CKA",
    description: "Run these immediately when your exam terminal opens. Saves 10–15 minutes across 16+ tasks and prevents YAML indentation errors.",
    code: String.raw`# 1. Bash autocomplete & fast kubectl aliases
source <(kubectl completion bash)
alias k=kubectl
complete -o default -F __start_kubectl k

# 2. Dry-run & instant delete variables
export do="--dry-run=client -o yaml"
export now="--force --grace-period=0"

# 3. Clean YAML editing in Vim (2-space indent, spaces not tabs)
cat <<'EOF' >> ~/.vimrc
set tabstop=2
set shiftwidth=2
set expandtab
set autoindent
EOF

# 4. Fast namespace switching helper
alias kn='kubectl config set-context --current --namespace'`
  },
  {
    title: "Imperative kubectl Generators (Never Write Boilerplate YAML)",
    cert: "CKA",
    description: "Generate valid specs in 3 seconds, redirect to a file, edit only the 3–4 lines needed, then apply.",
    code: String.raw`# Pod with command & args
k run web --image=nginx:1.27 --port=80 $do > pod.yaml
k run busy --image=busybox:1.36 --restart=Never $do -- sh -c "sleep 3600" > busy.yaml

# Deployment & expose Service
k create deploy api --image=nginx:1.27 --replicas=3 $do > deploy.yaml
k expose deploy api --port=80 --target-port=8080 --type=ClusterIP $do > svc.yaml

# ConfigMap, Secret, TLS Secret
k create cm app-cfg --from-literal=ENV=prod --from-file=app.conf $do > cm.yaml
k create secret generic db-cred --from-literal=pass=s3cr3t $do > secret.yaml
k create secret tls web-tls --cert=tls.crt --key=tls.key $do > tls.yaml

# RBAC (Role, ClusterRole, Bindings, ServiceAccount)
k create sa auditor -n dev
k create role pod-reader --verb=get,list,watch --resource=pods -n dev $do > role.yaml
k create rolebinding read-pods --role=pod-reader --serviceaccount=dev:auditor -n dev $do > rb.yaml

# Job, CronJob, Ingress, HPA
k create job calc --image=busybox -- sh -c "echo done" $do > job.yaml
k create cronjob nightly --image=busybox --schedule="0 2 * * *" -- date $do > cj.yaml
k create ing web --rule="app.local/api=api-svc:80,tls=web-tls" --class=nginx $do > ing.yaml
k autoscale deploy api --cpu-percent=60 --min=2 --max=6 $do > hpa.yaml`
  },
  {
    title: "JSONPath, Custom Columns & Sorting Cheatsheet",
    cert: "CKA",
    description: "Frequently tested in CKA for extracting node IPs, sorting pods by CPU/age/restarts, or listing PV capacities.",
    code: String.raw`# Sort pods by restart count or creation timestamp
k get pods -A --sort-by='.status.containerStatuses[0].restartCount'
k get events -A --sort-by='.metadata.creationTimestamp'

# Sort PersistentVolumes by capacity
k get pv --sort-by=.spec.capacity.storage

# Extract Node names & Internal IPs with custom-columns
k get nodes -o custom-columns=NAME:.metadata.name,INTERNAL_IP:.status.addresses[0].address,OS:.status.nodeInfo.osImage

# JSONPath with newline loop (nodes and taints)
k get nodes -o jsonpath='{range .items[*]}{.metadata.name}{"\t"}{.spec.taints[*].key}{"\n"}{end}'

# Find highest CPU/Memory pod in a namespace
k top pods -n prod --sort-by=cpu --no-headers | head -n 1

# Decode a Kubernetes Secret key in one line
k get secret db-cred -n prod -o jsonpath='{.data.pass}' | base64 -d; echo`
  },
  {
    title: "CKS Control Plane Safety Net & Fast Forensics",
    cert: "CKS",
    description: "Essential commands for safely editing static pods, recovering a crashed API server, and inspecting live container processes.",
    code: String.raw`# ALWAYS back up static pod manifests OUTSIDE /etc/kubernetes/manifests!
mkdir -p /root/manifest-backups
cp /etc/kubernetes/manifests/*.yaml /root/manifest-backups/

# When kube-apiserver won't come up (kubectl is down):
crictl ps -a | grep kube-apiserver
crictl logs --tail=50 <container-id>
journalctl -u kubelet -n 50 --no-pager

# Trace a suspicious container PID on the node
crictl ps
crictl inspect <container-id> | grep -i pid
ps -ef | grep <pid>
ls -la /proc/<pid>/exe
cat /proc/<pid>/cmdline | tr '\0' ' '; echo
ss -tulpn | grep <pid>

# Check Pod Security Admission labels on all namespaces
k get ns --show-labels | grep pod-security`
  },
  {
    title: "LFCS Rapid Triage & Verification One-Liners",
    cert: "LFCS",
    description: "High-leverage Linux commands that solve or verify 80% of LFCS exam tasks cleanly.",
    code: String.raw`# Disk & Inode check without crossing mountpoints
df -hT && df -i
du -xhd1 /var | sort -h

# Find files owned by user / SUID / large files and act safely
find / -xdev -perm -4000 -type f 2>/dev/null
find /var/log -xdev -type f -size +50M -exec ls -lh {} +

# Safe fstab & mount verification
blkid
findmnt --verify
mount -a && lsblk -f

# Network, Firewall & Sockets
ip -br addr && ip route
ss -tulpn
nft list ruleset   # or: ufw status verbose / firewall-cmd --list-all

# Verify systemd unit + drop-in + logs
systemctl cat <unit>
systemctl status <unit> --no-pager -l
journalctl -u <unit> --since "15 min ago" --no-pager`
  }
];
