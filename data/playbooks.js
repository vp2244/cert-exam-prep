window.EXAM_DATA = window.EXAM_DATA || {};

window.EXAM_DATA.playbooks = [
  // ==================== LFCS PLAYBOOKS (13) ====================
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
ExecStart=/usr/local/bin/myapp --port 8081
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
    id: "pb-linux-boot-fsck",
    cert: "LFCS",
    domain: "Operations Deployment",
    title: "Boot Recovery (GRUB, Rescue/Emergency, Root Reset) & Filesystem Repair",
    trigger: "System fails to boot, corrupt ext4/XFS filesystem, changing default boot target, or resetting a forgotten root password.",
    commands: String.raw`# 1. Inspect & switch default systemd boot targets
systemctl get-default
systemctl set-default multi-user.target
# Boot into rescue.target (local fs + basic services) or emergency.target (minimal RO root):
# In GRUB menu press 'e', append to linux line: systemd.unit=rescue.target

# 2. Root password reset via GRUB (RHEL/Rocky: rd.break; Ubuntu/Debian: init=/bin/bash)
# On RHEL/Rocky after booting with 'rd.break' at end of linux kernel line:
mount -o remount,rw /sysroot
chroot /sysroot
passwd root
touch /.autorelabel      # CRITICAL on SELinux systems so /etc/shadow gets relabeled!
exit && exit

# 3. Rebuild GRUB config after editing /etc/default/grub (e.g. GRUB_TIMEOUT)
update-grub                                    # Ubuntu / Debian
grub2-mkconfig -o /boot/grub2/grub.cfg         # RHEL / Rocky

# 4. Offline filesystem repair & ext4 tuning (ALWAYS umount first!)
umount /mnt/data
e2fsck -f -y /dev/sdb1                         # ext4 repair
tune2fs -m 1 -L DATA_VOL /dev/sdb1             # reserve 1% blocks & set ext4 label
xfs_repair /dev/sdc1                           # XFS repair (unmounted!)
xfs_admin -L XFS_DATA /dev/sdc1                # set XFS label`,
    deepDive: "In `emergency.target`, `/` is mounted read-only and minimal units run — remount with `mount -o remount,rw /` to fix a broken `/etc/fstab`. On SELinux hosts, changing `/etc/shadow` outside normal boot strips its `shadow_t` context unless `touch /.autorelabel` triggers a relabel on next boot.",
    traps: "NEVER run `e2fsck` or `xfs_repair` on a mounted read-write filesystem — it causes severe corruption! Always `umount` first (or use a rescue shell for `/`).",
    docLabel: "Red Hat: Troubleshooting Boot Issues",
    docUrl: "https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/9/html/configuring_basic_system_settings/working-with-systemd-targets_configuring-basic-system-settings"
  },
  {
    id: "pb-linux-pkg-containers-vm",
    cert: "LFCS",
    domain: "Operations Deployment",
    title: "Packages & Repos (apt/dnf), Containers (podman/docker) & libvirt VMs",
    trigger: "Adding software repos, querying package owners, running persistent containers, or managing KVM/libvirt virtual machines.",
    commands: String.raw`# ===== 1. PACKAGES & REPOSITORIES =====
# Debian / Ubuntu (apt + dpkg)
apt-get update && apt-get install -y nginx
apt-cache policy nginx                         # versions & repo priority
dpkg -S /usr/sbin/sshd                         # which package owns this file?
dpkg -L openssh-server                         # files installed by package
# RHEL / Rocky (dnf + rpm)
dnf repolist all
dnf config-manager --add-repo https://example.com/repo.repo
rpm -qf /usr/sbin/sshd                         # which package owns this file?
rpm -ql openssh-server

# ===== 2. CONTAINERS (podman / docker) =====
podman run -d --name web \
  -p 8888:80 \
  -v /srv/html:/usr/share/nginx/html:ro,Z \
  --restart=always \
  nginx:1.27
systemctl enable --now podman-restart.service  # REQUIRED for --restart=always to survive a reboot (podman has no daemon)
# Docker equivalent (dockerd applies restart policies at boot):
# docker run -d --name web --restart unless-stopped -p 8888:80 -v /srv/html:/usr/share/nginx/html:ro nginx:1.27
podman ps -a && podman logs --tail 20 web
podman exec -it web sh

# ===== 3. LIBVIRT / KVM VIRTUAL MACHINES =====
virsh list --all
virsh start vm1 && virsh autostart vm1         # start now + boot on host startup
virsh setmaxmem vm1 2G --config                # persistent max memory
virsh setmem vm1 2G --config --live            # adjust memory
virsh dominfo vm1 && virsh net-list --all
# Create VM from CLI:
virt-install --name vm2 --memory 1024 --vcpus 1 \
  --disk path=/var/lib/libvirt/images/vm2.qcow2,size=10 \
  --os-variant ubuntu24.04 --network network=default --import --noautoconsole`,
    deepDive: "On SELinux hosts, adding `:Z` to a `podman`/`docker` bind mount (`-v /host:/ctr:Z`) automatically relabels the host directory with a private container SELinux context so the container isn't blocked by Permission Denied. For `virsh`, `--config` persists to the VM XML across reboots while `--live` updates a running VM.",
    traps: "Remember the package-owner lookup difference: `dpkg -S <path>` on Debian/Ubuntu vs `rpm -qf <path>` on RHEL/Rocky. In `virsh`, changing memory without `--config` resets back to the old value after the VM restarts! Podman `--restart=always` alone does NOT survive a reboot — enable `podman-restart.service` or define a Quadlet `.container` unit in `/etc/containers/systemd/`.",
    docLabel: "libvirt virsh Command Reference",
    docUrl: "https://libvirt.org/manpages/virsh.html"
  },
  {
    id: "pb-linux-timers-limits-ldap",
    cert: "LFCS",
    domain: "Operations Deployment",
    title: "Scheduling (cron/at/systemd timers), Resource Limits & Shell/LDAP Profiles",
    trigger: "Scheduling recurring or one-shot jobs, capping user/service CPU & memory, setting global shell env vars, or integrating LDAP/SSSD.",
    commands: String.raw`# ===== 1. CRON, AT & SYSTEMD TIMERS =====
# Cron syntax: min(0-59) hr(0-23) dom(1-31) mon(1-12) dow(0-7) cmd
crontab -u alice -e
# Example: */15 * * * 1-5 /usr/local/bin/report.sh >> /var/log/report.log 2>&1

# One-shot 'at' job (ensure atd is active!)
systemctl enable --now atd
echo "/usr/local/bin/cleanup.sh" | at now + 10 minutes
atq && atrm <job_id>

# systemd Timer (/etc/systemd/system/backup.timer -> triggers backup.service)
cat <<'EOF' > /etc/systemd/system/backup.timer
[Unit]
Description=Run backup daily at 03:30
[Timer]
OnCalendar=*-*-* 03:30:00
Persistent=true
[Install]
WantedBy=timers.target
EOF
systemctl daemon-reload && systemctl enable --now backup.timer
systemctl list-timers --all

# ===== 2. USER & SERVICE RESOURCE LIMITS =====
# User limits (/etc/security/limits.d/99-app.conf): <domain> <type> <item> <value>
echo "alice soft nofile 4096" >> /etc/security/limits.d/99-app.conf
echo "alice hard nofile 8192" >> /etc/security/limits.d/99-app.conf
ulimit -n                                      # inspect current shell open-file limit

# systemd Service cgroup limits (via 'systemctl edit myapp.service'):
# [Service]
# MemoryMax=512M
# CPUQuota=50%

# ===== 3. SHELL PROFILES & LDAP/SSSD =====
# System-wide login env drop-in:
echo 'export APP_ENV=production' > /etc/profile.d/app-env.sh
# Inspect NSS + SSSD/LDAP account lookup:
grep -E '^(passwd|group|shadow):' /etc/nsswitch.conf
systemctl status sssd && getent passwd <ldap_user>`,
    deepDive: "`systemd` timers with `Persistent=true` catch up missed runs after downtime (unlike standard `cron`), and log every run cleanly into `journald`. Service cgroup limits (`MemoryMax`, `CPUQuota`) enforce hard kernel cgroups v2 ceilings per daemon, whereas `/etc/security/limits.conf` applies to PAM login sessions.",
    traps: "Remember `systemd` services do NOT read `/etc/security/limits.conf`! To raise open files for a systemd daemon, set `LimitNOFILE=65536` inside a `systemctl edit` drop-in, not in `limits.conf`.",
    docLabel: "ArchWiki: systemd/Timers",
    docUrl: "https://wiki.archlinux.org/title/Systemd/Timers"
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
    title: "Linux Networking, DNS, Exam-Safe Firewalls (ufw/firewalld) & Sysctl",
    trigger: "Blocked service port, broken DNS lookup, persistent kernel tuning, or opening/redirecting firewall ports safely.",
    commands: String.raw`# Core network & socket diagnostics
ip -br addr
ip route
ss -tulpn
getent hosts api.internal     # follows /etc/nsswitch.conf (/etc/hosts then DNS)
dig +short @8.8.8.8 kubernetes.io

# Persistent kernel parameter (e.g., IP forwarding for routing/NAT/K8s)
cat <<'EOF' > /etc/sysctl.d/99-forwarding.conf
net.ipv4.ip_forward = 1
EOF
sysctl --system

# CRITICAL LFCS RULE: ALWAYS preserve 8080/tcp, 4505/tcp, 4506/tcp before enabling any firewall!
# 1) UFW (Ubuntu) — allow SSH + LFCS management ports FIRST!
ufw allow 22/tcp && ufw allow 443/tcp
ufw allow 8080/tcp && ufw allow 4505/tcp && ufw allow 4506/tcp
ufw --force enable && ufw status verbose
# UFW port redirect 8888 -> 80: add to /etc/ufw/before.rules ABOVE the *filter section,
# then 'ufw allow 80/tcp' (INPUT sees port 80 after REDIRECT) and 'ufw reload':
#   *nat
#   :PREROUTING ACCEPT [0:0]
#   -A PREROUTING -p tcp --dport 8888 -j REDIRECT --to-ports 80
#   COMMIT

# 2) firewalld (RHEL/Rocky) — redirect safe port 8888 -> 80 (NEVER redirect 8080!)
firewall-cmd --permanent --add-port=8080/tcp --add-port=4505/tcp --add-port=4506/tcp
firewall-cmd --permanent --add-port=8888/tcp
firewall-cmd --permanent --add-forward-port=port=8888:proto=tcp:toport=80
firewall-cmd --reload && firewall-cmd --list-all`,
    deepDive: "Network troubleshooting follows the stack: Layer 2/3 link & IP (`ip -br addr`), routing (`ip route get <dest>`), firewall (`nft list ruleset` / `ufw` / `firewall-cmd`), listening socket (`ss -tulpn`), and DNS (`getent` / `dig`).",
    traps: "LFCS EXAM HAZARD: Official LFCS instructions strictly forbid blocking incoming ports `8080/tcp`, `4505/tcp`, and `4506/tcp` (the instructions give no reason; 4505/4506 are SaltStack's default ports). Also in `firewalld`, `--permanent` does NOT take effect until `firewall-cmd --reload`!",
    docLabel: "Linux Networking Fundamentals",
    docUrl: "https://www.digitalocean.com/community/tutorials/an-introduction-to-networking-terminology-interfaces-and-protocols"
  },
  {
    id: "pb-linux-adv-net",
    cert: "LFCS",
    domain: "Networking",
    title: "Bonding, Bridges, Persistent Static Routes, nftables/iptables NAT & Reverse Proxies",
    trigger: "Configuring NIC teaming/bridges, persistent routes, raw nftables/iptables NAT, or nginx/HAProxy load balancers.",
    commands: String.raw`# ===== 0. NETPLAN (Ubuntu): /etc/netplan/60-exam.yaml (chmod 600) =====
# network:
#   version: 2
#   ethernets:
#     eth1:
#       addresses: [192.168.50.10/24]
#       routes: [{ to: 10.20.0.0/24, via: 192.168.50.1 }]
#     eth2: {}
#     eth3: {}
#   bonds:
#     bond0:
#       interfaces: [eth2, eth3]
#       addresses: [10.10.10.5/24]
#       parameters: { mode: active-backup, mii-monitor-interval: 100 }
netplan generate && netplan try      # auto-reverts after 120 s unless you confirm
netplan apply

# ===== 1. PERSISTENT STATIC ROUTES, BRIDGES & BONDING (nmcli) =====
# Add persistent static route
nmcli con mod eth0 +ipv4.routes "10.50.0.0/24 192.168.1.1"
nmcli con up eth0 && ip route

# Create active-backup bond with 2 NICs
nmcli con add type bond ifname bond0 con-name bond0 bond.options "mode=active-backup,miimon=100"
nmcli con add type ethernet ifname eth1 master bond0
nmcli con add type ethernet ifname eth2 master bond0
nmcli con mod bond0 ipv4.addresses 192.168.10.20/24 ipv4.method manual
nmcli con up bond0

# Create Linux bridge br0
nmcli con add type bridge ifname br0 con-name br0 ipv4.method manual ipv4.addresses 10.10.0.1/24
nmcli con add type bridge-slave ifname eth3 master br0 && nmcli con up br0

# ===== 2. NFTABLES & IPTABLES NAT / PORT FORWARDING =====
# nftables: enable masquerade + port redirect 8888 -> 80
nft add table ip nat
nft 'add chain ip nat prerouting { type nat hook prerouting priority dstnat; }'
nft 'add chain ip nat postrouting { type nat hook postrouting priority srcnat; }'
nft add rule ip nat prerouting tcp dport 8888 redirect to :80
nft add rule ip nat postrouting oifname "eth0" masquerade
# prerouting never sees connections made FROM this host — add an output hook for local traffic:
nft 'add chain ip nat output { type nat hook output priority -100; }'
nft add rule ip nat output tcp dport 8888 redirect to :80
# Persist ONLY your table (a full 'nft list ruleset' also captures ufw/firewalld/docker/kube-proxy tables!)
{ echo '#!/usr/sbin/nft -f'; echo 'table ip nat'; echo 'delete table ip nat'; nft list table ip nat; } > /etc/nftables.conf
nft -c -f /etc/nftables.conf && systemctl enable nftables

# iptables equivalent:
iptables -t nat -A PREROUTING -p tcp --dport 8888 -j REDIRECT --to-port 80
iptables -t nat -A POSTROUTING -o eth0 -j MASQUERADE

# ===== 3. REVERSE PROXY & LOAD BALANCING (nginx & HAProxy) =====
# /etc/nginx/conf.d/lb.conf:
upstream backend_pool {
  server 127.0.0.1:9001;
  server 127.0.0.1:9002;
}
server {
  listen 80;
  location / {
    proxy_pass http://backend_pool;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
  }
}
# Validate & reload: nginx -t && systemctl reload nginx

# /etc/haproxy/haproxy.cfg snippet:
# frontend http_in
#   bind *:80
#   default_backend web_nodes
# backend web_nodes
#   balance roundrobin
#   server s1 127.0.0.1:9001 check
#   server s2 127.0.0.1:9002 check
# Validate: haproxy -c -f /etc/haproxy/haproxy.cfg && systemctl reload haproxy`,
    deepDive: "For NAT/MASQUERADE routing between interfaces to pass forwarded packets, `net.ipv4.ip_forward = 1` MUST be enabled in sysctl! Always validate proxy configs with `nginx -t` or `haproxy -c -f` before reloading.",
    traps: "Runtime rules vanish on reboot: persist ONLY your own table into `/etc/nftables.conf` (check it with `nft -c -f`) and `systemctl enable nftables` — on RHEL the service loads `/etc/sysconfig/nftables.conf`. For iptables use `netfilter-persistent save`. Never dump `nft list ruleset` wholesale on a host running ufw, firewalld, Docker or kube-proxy. Find out which stack owns an interface (`ls /etc/netplan`, `nmcli dev status`, `networkctl list`) before editing — the other one persists nothing.",
    docLabel: "nftables Wiki: NAT & Masquerading",
    docUrl: "https://wiki.nftables.org/wiki-nftables/index.php/Performing_Network_Address_Translation_(NAT)"
  },
  {
    id: "pb-linux-adv-storage",
    cert: "LFCS",
    domain: "Storage",
    title: "NFS Server (/etc/exports), autofs, SMB/CIFS, iSCSI, iostat, tmpfs & /proc|/sys",
    trigger: "Exporting NFS shares, on-demand automounting, connecting SMB/iSCSI targets, or profiling storage I/O & virtual filesystems.",
    commands: String.raw`# ===== 1. NFS SERVER (/etc/exports) =====
mkdir -p /srv/nfs/shared
echo "/srv/nfs/shared 192.168.1.0/24(rw,sync,no_subtree_check)" >> /etc/exports
exportfs -rav                                  # export & validate
showmount -e localhost

# ===== 2. AUTOFS (On-Demand Automounter) =====
# /etc/auto.master.d/nfs.autofs:
#   /mnt/auto   /etc/auto.nfs   --timeout=60
# /etc/auto.nfs:
#   data   -rw,sync   nfs-server.local:/srv/nfs/shared
systemctl enable --now autofs
ls /mnt/auto/data                              # triggers automatic mount!

# ===== 3. SMB / CIFS & iSCSI =====
# Mount SMB share persistently via credentials file (chmod 600 /root/.smbcreds)
# //filesrv/share  /mnt/smb  cifs  credentials=/root/.smbcreds,_netdev  0 0
mount -t cifs //filesrv/share /mnt/smb -o credentials=/root/.smbcreds

# iSCSI discovery & login (network block device)
iscsiadm -m discovery -t sendtargets -p 192.168.1.50
iscsiadm -m node --login
lsblk                                          # new /dev/sdX block device appears

# ===== 4. IOSTAT, TMPFS, /PROC & /SYS =====
iostat -xz 1 3                                 # extended disk I/O utilization & await
# Persistent RAM-backed tmpfs in /etc/fstab:
# tmpfs  /mnt/ramcache  tmpfs  size=256M,mode=1777  0 0
cat /proc/meminfo | head -n 5                  # kernel memory stats
cat /sys/block/sda/queue/scheduler             # I/O scheduler tuning`,
    deepDive: "`/proc` exposes live process & kernel state (`sysctl` reads/writes `/proc/sys/`), while `/sys` (`sysfs`) exposes hardware devices, block queues, and cgroups (`/sys/fs/cgroup`). `tmpfs` mounts volatile RAM+swap filesystems ideal for ultra-fast scratch space.",
    traps: "Never put plaintext SMB passwords directly in world-readable `/etc/fstab` — store `username=` and `password=` in a `chmod 600` credentials file referenced via `credentials=/root/.smbcreds`. For `autofs`, don't manually `mkdir /mnt/auto/data` inside the managed mountpoint.",
    docLabel: "Ubuntu Server: NFS & Autofs Guide",
    docUrl: "https://ubuntu.com/server/docs/network-file-system-nfs"
  },
  {
    id: "pb-linux-selinux-ssh",
    cert: "LFCS",
    domain: "Operations Deployment",
    title: "SELinux / AppArmor & OpenSSH Hardening",
    trigger: "Permission denied despite 755 permissions (MAC denial) or locking down SSH access safely.",
    commands: String.raw`# SELinux diagnostics & remediation (RHEL/Rocky)
getenforce
ls -Z /var/www/html
semanage fcontext -a -t httpd_sys_content_t "/srv/web(/.*)?"
restorecon -Rv /srv/web
setsebool -P httpd_can_network_connect on
ausearch -m avc -ts recent

# AppArmor diagnostics & remediation (Ubuntu/Debian)
aa-status
aa-enforce /etc/apparmor.d/usr.sbin.nginx          # or aa-complain (package apparmor-utils)
apparmor_parser -r /etc/apparmor.d/usr.sbin.nginx
journalctl -k | grep 'apparmor="DENIED"'

# SSH safe hardening (/etc/ssh/sshd_config.d/00-hardening.conf — the FIRST value read wins!)
# PermitRootLogin no | PasswordAuthentication no | PubkeyAuthentication yes
sshd -t && (systemctl reload ssh 2>/dev/null || systemctl reload sshd)   # Ubuntu unit = ssh, RHEL = sshd
sshd -T | grep -E 'permitrootlogin|passwordauthentication'
# Ubuntu 22.10+/24.04 is socket-activated: after changing Port/ListenAddress run
# systemctl daemon-reload && systemctl restart ssh.socket`,
    deepDive: "Discretionary Access Control (`rwx`) runs first; Mandatory Access Control (SELinux or AppArmor) runs second. Even root is blocked by SELinux if `httpd_t` reads a file labeled `user_home_t` or binds an unallowed port without `semanage port -a -t http_port_t -p tcp 8888`.",
    traps: "Using `chcon` is temporary (wiped by `restorecon` or filesystem relabeling). For persistence across relabels, always register with `semanage fcontext -a` followed by `restorecon -Rv`. For SSH: sshd keeps the FIRST value it reads per keyword and reads `sshd_config.d/*.conf` in lexical order — Ubuntu cloud images ship `50-cloud-init.conf` with `PasswordAuthentication yes`, so a `99-` file silently loses. Always confirm with `sshd -T`.",
    docLabel: "Red Hat SELinux Troubleshooting",
    docUrl: "https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/9/html/using_selinux/troubleshooting-problems-related-to-selinux_using-selinux"
  },
  {
    id: "pb-linux-git-openssl",
    cert: "LFCS",
    domain: "Essential Commands",
    title: "Git Workflows & OpenSSL CSR / Local CA Signing / s_client Debugging",
    trigger: "Managing config repos with Git, generating CSRs & signing certs with a local CA, or debugging live HTTPS certificates.",
    commands: String.raw`# ===== 1. GIT ESSENTIAL COMMANDS =====
git clone /srv/repo.git workdir && cd workdir
git config user.name "Admin" && git config user.email "admin@local"
git checkout -b fix-nginx                      # or: git switch -c fix-nginx
git status && git diff
git add nginx.conf && git commit -m "Enable TLS"
git checkout main && git merge fix-nginx
git log --oneline --graph -n 10
git remote -v && git push -u origin main      # publish a branch
git revert <sha>                              # safe undo on shared history (vs. git reset --hard = local only)

# ===== 2. OPENSSL: SELF-SIGNED, CSR, LOCAL CA SIGNING & S_CLIENT =====
# A) Self-signed cert + key in one command
openssl req -x509 -newkey rsa:2048 -nodes -days 365 \
  -keyout self.key -out self.crt -subj "/CN=portal.internal"

# B) Generate Private Key + CSR WITH SANs (curl/browsers ignore CN for hostname checks!)
openssl genrsa -out app.key 2048
openssl req -new -key app.key -out app.csr -subj "/CN=app.internal/O=Ops" \
  -addext "subjectAltName=DNS:app.internal,DNS:www.app.internal"

# C) Sign CSR using a local CA (ca.crt + ca.key) and COPY its SANs (OpenSSL 3)
openssl x509 -req -in app.csr -CA ca.crt -CAkey ca.key -CAcreateserial \
  -copy_extensions copyall -out app.crt -days 365

# D) Inspect cert file & debug live remote HTTPS server handshake
openssl x509 -in app.crt -noout -subject -issuer -dates -ext subjectAltName
openssl verify -CAfile ca.crt app.crt
echo | openssl s_client -connect app.internal:443 -servername app.internal 2>/dev/null \
  | openssl x509 -noout -subject -issuer -dates`,
    deepDive: "`openssl s_client -connect host:443 -servername host` sends the TLS SNI header and displays the exact certificate chain served by a live web server/Ingress — indispensable for diagnosing expired certs or mismatched CN/SANs.",
    traps: "Forgetting `-nodes` on `openssl req` prompts for a private-key passphrase, which causes `nginx`/`httpd` to hang or fail on boot! Always lock down private keys with `chmod 600 *.key`. `openssl x509 -req` drops the CSR's extensions unless you pass `-copy_extensions copyall` (or `-extfile`) — a cert without SANs still passes `openssl verify` but fails in real clients.",
    docLabel: "OpenSSL x509 Manual",
    docUrl: "https://docs.openssl.org/master/man1/openssl-x509/"
  },
  {
    id: "pb-linux-swap-nfs",
    cert: "LFCS",
    domain: "Storage",
    title: "Swap Management, Persistent NFS Client & Backup Archives (tar/rsync)",
    trigger: "Adding swap space, mounting remote NFS exports persistently, or creating verifiable system backups.",
    commands: String.raw`# Create & persist a 512MB swapfile
dd if=/dev/zero of=/swapfile bs=1M count=512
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
    deepDive: "Swap files must be `chmod 600` (owned by root) or `swapon` rejects insecure permissions. On Kubernetes nodes (CKA/CKS), swap is normally disabled (`swapoff -a` + comment out in `/etc/fstab`).",
    traps: "Forgetting `_netdev` on NFS/network entries in `/etc/fstab` can hang boot before networking comes up. In `rsync`, a trailing `/` on source (`src/` vs `src`) changes whether contents or the folder itself are copied.",
    docLabel: "Ubuntu NFS & Storage Docs",
    docUrl: "https://ubuntu.com/server/docs/network-file-system-nfs"
  },

  // ==================== CKA PLAYBOOKS (15) ====================
  {
    id: "pb-cka-kubeadm-init-ha",
    cert: "CKA",
    domain: "Cluster Architecture",
    title: "kubeadm Init & Join From Scratch (v1.37 Node Prep & HA Control Plane)",
    trigger: "Preparing bare Linux nodes for Kubernetes v1.37, bootstrapping a cluster with kubeadm, or configuring an HA control plane.",
    commands: String.raw`# ===== 1. OS PREREQUISITES (Every Control Plane & Worker Node) =====
swapoff -a && sed -i '/ swap / s/^/#/' /etc/fstab

cat <<'EOF' > /etc/modules-load.d/k8s.conf
overlay
br_netfilter
EOF
modprobe overlay && modprobe br_netfilter

cat <<'EOF' > /etc/sysctl.d/k8s.conf
net.bridge.bridge-nf-call-iptables  = 1
net.bridge.bridge-nf-call-ip6tables = 1
net.ipv4.ip_forward                 = 1
EOF
sysctl --system

# ===== 2. CONTAINERD WITH SystemdCgroup = true (CRITICAL!) =====
mkdir -p /etc/containerd
containerd config default > /etc/containerd/config.toml
sed -i 's/SystemdCgroup = false/SystemdCgroup = true/' /etc/containerd/config.toml
grep -n SystemdCgroup /etc/containerd/config.toml   # VERIFY: sed silently no-ops if the line is absent
systemctl enable --now containerd && systemctl restart containerd
stat -fc %T /sys/fs/cgroup                         # must print cgroup2fs (kubelet >= v1.35 refuses cgroup v1)
containerd --version                               # Kubernetes v1.36+ needs containerd 2.x

# ===== 3. ADD OFFICIAL pkgs.k8s.io v1.37 APT REPO =====
mkdir -p -m 755 /etc/apt/keyrings
curl -fsSL https://pkgs.k8s.io/core:/stable:/v1.37/deb/Release.key \
  | gpg --dearmor -o /etc/apt/keyrings/kubernetes-apt-keyring.gpg
echo 'deb [signed-by=/etc/apt/keyrings/kubernetes-apt-keyring.gpg] https://pkgs.k8s.io/core:/stable:/v1.37/deb/ /' \
  > /etc/apt/sources.list.d/kubernetes.list
apt-get update && apt-get install -y kubelet kubeadm kubectl
apt-mark hold kubelet kubeadm kubectl

# ===== 4. BOOTSTRAP (Single CP or HA Control Plane) =====
# Single control plane:
kubeadm init --pod-network-cidr=192.168.0.0/16

# High-Availability (HA) control plane behind load balancer lb.internal:6443:
kubeadm init \
  --control-plane-endpoint="lb.internal:6443" \
  --upload-certs \
  --pod-network-cidr=192.168.0.0/16

# Set up admin kubeconfig:
mkdir -p $HOME/.kube && cp -i /etc/kubernetes/admin.conf $HOME/.kube/config
chown $(id -u):$(id -g) $HOME/.kube/config

# Generate fresh worker join command later:
kubeadm token create --print-join-command`,
    deepDive: "kubeadm configures the kubelet for the `systemd` cgroup driver; if `containerd` leaves `SystemdCgroup = false` (cgroupfs), two cgroup managers fight over container memory accounting and static pods crash-loop. On containerd 2.x the runc options live under `[plugins.'io.containerd.cri.v1.runtime'.containerd.runtimes.runc.options]` — older guides show the 1.x `grpc.v1.cri` path. `--upload-certs` encrypts control-plane PKI certs into a temporary Secret for 2 hours so secondary CP nodes join cleanly with `--control-plane --certificate-key`.",
    traps: "After `kubeadm init`, the control-plane node stays `NotReady` until you install a CNI plugin! And `--pod-network-cidr` must match the CIDR expected by your chosen CNI (e.g. `192.168.0.0/16` for Calico, `10.244.0.0/16` for Flannel).",
    docLabel: "Kubernetes Docs: Creating a cluster with kubeadm",
    docUrl: "https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/create-cluster-kubeadm/"
  },
  {
    id: "pb-cka-cni-csi-operators",
    cert: "CKA",
    domain: "Cluster Architecture",
    title: "CNI/CSI/CRI Interfaces, Installing a CNI & Installing/Configuring Operators",
    trigger: "Installing a CNI plugin on a fresh cluster, understanding plugin boundaries, or installing and troubleshooting an Operator.",
    commands: String.raw`# ===== 1. PLUGIN BOUNDARIES =====
# CRI (Container Runtime Interface): kubelet <-> containerd / CRI-O (/run/containerd/containerd.sock)
# CNI (Container Network Interface): Pod IP allocation & routing (/etc/cni/net.d/, /opt/cni/bin/)
# CSI (Container Storage Interface): Dynamic PV provisioning via StorageClass provisioners

# ===== 2. INSTALL A CNI PLUGIN (Example: Calico Tigera Operator or Flannel) =====
# v3.29.0 below is only an EXAMPLE — on the exam use exactly the URL/version the task gives you.
# Need NetworkPolicy enforcement? Flannel alone does NOT enforce it — pick Calico or Cilium.
k create -f https://raw.githubusercontent.com/projectcalico/calico/v3.29.0/manifests/tigera-operator.yaml
k create -f https://raw.githubusercontent.com/projectcalico/calico/v3.29.0/manifests/custom-resources.yaml
# Verify CNI config dropped onto nodes & CoreDNS turns Running:
ls -la /etc/cni/net.d/
k get pods -n kube-system

# ===== 3. INSTALL & CONFIGURE AN OPERATOR (Example: cert-manager via Helm) =====
helm repo add jetstack https://charts.jetstack.io && helm repo update
helm upgrade --install cert-manager jetstack/cert-manager \
  -n cert-manager --create-namespace \
  --set crds.enabled=true

# Inspect installed CRDs, Custom Resources & Operator controller reconciliation logs:
k get crd | grep cert-manager
k explain certificate.spec --recursive
k get certificates -A
k logs -n cert-manager deploy/cert-manager --tail=40`,
    deepDive: "Operators encode operational domain knowledge as **CRD (desired state schema) + Controller Deployment (reconciliation loop)**. Installing an operator typically installs CRDs, RBAC (ServiceAccount + ClusterRole), and the controller pods.",
    traps: "When a Custom Resource isn't taking effect, `kubectl get <cr>` only shows its spec — check `kubectl describe <cr>` (`Status.Conditions`) AND `kubectl logs` on the operator's controller pod!",
    docLabel: "Kubernetes Docs: Operator Pattern",
    docUrl: "https://kubernetes.io/docs/concepts/extend-kubernetes/operator/"
  },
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

# 5. Ephemeral debug container (for distroless pods without shells!)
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
    commands: String.raw`# 1. Check Service selector vs Pod labels & EndpointSlices (Endpoints API deprecated since v1.33)
k get svc -n <ns>
k get endpointslices -n <ns> -l kubernetes.io/service-name=<svc> -o wide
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
    deepDive: "A Service is a virtual IP implemented by `kube-proxy` (`KUBE-SVC` iptables chains, or the nftables mode GA since v1.33) or Cilium eBPF. If its EndpointSlices list no ready endpoints, traffic has nowhere to go — 90% of the time either the Service `spec.selector` doesn't match Pod labels, OR the Pod's `readinessProbe` is failing (not-ready Pods stay listed with `ready: false`). Read the symptom: timeout = no ready endpoints/NetworkPolicy/CNI; connection refused = nothing listening on `targetPort`; NXDOMAIN = DNS.",
    traps: "Services expose `port` (cluster-facing) and forward to `targetPort` (container-facing). Mixing them up causes immediate `Connection refused` even when Endpoints are populated!",
    docLabel: "Kubernetes Docs: Debugging Services",
    docUrl: "https://kubernetes.io/docs/tasks/debug/debug-application/debug-service/"
  },
  {
    id: "pb-cka-gateway-api",
    cert: "CKA",
    domain: "Services & Networking",
    title: "Gateway API (GatewayClass, Gateway TLS, HTTPRoute Filters & Canary Splits)",
    trigger: "Configuring modern L7 HTTP/HTTPS routing, header/path rewrite filters, HTTP→HTTPS redirects, or migrating off the retired ingress-nginx.",
    commands: String.raw`# Inspect existing Gateway API resources & status conditions
k get gatewayclass,gateway,httproute,referencegrant -A
k describe httproute app-route -n web

# Gateway with HTTP + HTTPS TLS listener & HTTPRoute with URLRewrite + Canary Split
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
  - name: https
    protocol: HTTPS
    port: 443
    hostname: "app.example.com"
    tls:
      mode: Terminate
      certificateRefs:
      - name: app-tls       # kubernetes.io/tls Secret in 'web'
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
        value: /v1
    filters:
    - type: URLRewrite
      urlRewrite:
        path:
          type: ReplacePrefixMatch
          replacePrefixMatch: /api
    - type: RequestHeaderModifier
      requestHeaderModifier:
        set:
        - name: X-Gateway
          value: prod
    backendRefs:
    - name: api-v1
      port: 80
      weight: 80
    - name: api-v2
      port: 80
      weight: 20
---
# HTTP -> HTTPS redirect: a redirect-only route on the 'http' listener
# (then add 'sectionName: https' to app-route's parentRefs so it serves HTTPS only)
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: http-to-https
  namespace: web
spec:
  parentRefs:
  - name: prod-gateway
    sectionName: http
  hostnames:
  - "app.example.com"
  rules:
  - filters:
    - type: RequestRedirect
      requestRedirect:
        scheme: https
        statusCode: 301`,
    deepDive: "Gateway API replaces vendor-specific Ingress annotations with a portable, role-separated API (and matters beyond CKA now that community `ingress-nginx` was retired in March 2026). Migration map: `ingressClassName` → `gatewayClassName`, `tls.secretName` → listener `certificateRefs`, `host` → `hostnames`, Prefix/Exact → PathPrefix/Exact, rewrite annotations → `URLRewrite`. Cross-namespace `backendRefs` or `certificateRefs` require an explicit `ReferenceGrant` in the target namespace.",
    traps: "Always check `k describe httproute` for `Accepted: True` and `ResolvedRefs: True`. Common mistakes: wrong `gatewayClassName`, mismatched `hostnames` between Gateway listener and HTTPRoute, or missing `allowedRoutes.namespaces.from: All` for routes in other namespaces.",
    docLabel: "Kubernetes Gateway API Docs (Exam Allowed)",
    docUrl: "https://gateway-api.sigs.k8s.io/guides/"
  },
  {
    id: "pb-cka-ingress-gw-coredns",
    cert: "CKA",
    domain: "Services & Networking",
    title: "Complete Ingress YAML & CoreDNS Corefile Editing",
    trigger: "Writing a full multi-path Ingress manifest or customizing cluster DNS forwarding/rewriting in CoreDNS.",
    commands: String.raw`# ===== 1. COMPLETE INGRESS YAML (Host + Multi-Path + IngressClass) =====
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: shop-ingress
  namespace: shop
spec:
  ingressClassName: nginx
  rules:
  - host: shop.example.com
    http:
      paths:
      - path: /api
        pathType: Prefix
        backend:
          service:
            name: api-svc
            port:
              number: 8080
      - path: /
        pathType: Prefix
        backend:
          service:
            name: web-svc
            port:
              number: 80

# ===== 2. COREDNS COREFILE EDIT (Custom Upstream Domain / Rewrite) =====
k edit cm coredns -n kube-system
# Example Corefile snippet:
# .:53 {
#     errors
#     health
#     ready
#     kubernetes cluster.local in-addr.arpa ip6.arpa {
#        pods insecure
#        fallthrough in-addr.arpa ip6.arpa
#     }
#     forward . /etc/resolv.conf
#     cache 30
#     loop
#     reload
# }
# corp.internal:53 {
#     forward . 10.96.0.53
# }

# Force immediate reload & check CoreDNS logs for Corefile syntax errors:
k rollout restart deploy/coredns -n kube-system
k logs -n kube-system -l k8s-app=kube-dns --tail=30`,
    deepDive: "CoreDNS loads its `Corefile` from the `coredns` ConfigMap in `kube-system`. The `reload` plugin polls for changes roughly every 30s, or `k rollout restart deploy/coredns -n kube-system` applies changes immediately. Always specify `spec.ingressClassName` on Ingress (matching `k get ingressclass`).",
    traps: "A single syntax typo in `Corefile` puts CoreDNS pods into `CrashLoopBackOff` — immediately check `k logs -n kube-system -l k8s-app=kube-dns` after editing!",
    docLabel: "Kubernetes Docs: Customizing DNS Service",
    docUrl: "https://kubernetes.io/docs/tasks/administer-cluster/dns-custom-nameservers/"
  },
  {
    id: "pb-cka-helm-kustomize",
    cert: "CKA",
    domain: "Cluster Architecture",
    title: "Helm & Kustomize Workflows — 2025/2026 CKA",
    trigger: "Installing/upgrading cluster components via Helm charts or managing environment overlays with Kustomize.",
    commands: String.raw`# ===== HELM =====
# Note: Bitnami restricted its free image catalog in 2025 — use active upstream repos in home labs!
helm repo add metrics-server https://kubernetes-sigs.github.io/metrics-server/
helm repo update
helm search repo metrics-server --versions

# Inspect default values BEFORE installing!
helm show values metrics-server/metrics-server > default-values.yaml

# Install / Upgrade with overrides & rollback
helm upgrade --install metrics-server metrics-server/metrics-server \
  -n kube-system \
  --set args={--kubelet-insecure-tls} -f custom-values.yaml
helm list -A
helm history metrics-server -n kube-system
helm rollback metrics-server 1 -n kube-system
helm template myrel ./my-chart -f custom-values.yaml > rendered.yaml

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
    deepDive: "Helm packages versioned charts and stores release history in Secrets (`sh.helm.release.v1.*`). Kustomize avoids templating entirely — it takes valid base YAML and layers declarative transformers (`namespace`, `namePrefix`, `images`, `patches`) cleanly.",
    traps: "Helm releases are namespace-scoped: `helm list` without `-n <ns>` or `-A` only shows releases in `default`! For Kustomize, `-k` takes a DIRECTORY containing `kustomization.yaml`, not an individual file. Run `helm version` first: Helm 4 renamed `--atomic` → `--rollback-on-failure` and `--force` → `--force-replace` (old names still warn), and `helm template` leaves out a chart's `crds/` folder unless you pass `--include-crds`.",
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
    deepDive: "NetworkPolicies are **additive** (union of all matching policies) and enforced by a compliant CNI (Calico/Cilium — basic Flannel ignores NetworkPolicies!). By default, pods are non-isolated; once ANY policy selects a pod for Ingress or Egress, unmatched traffic in that direction is dropped.",
    traps: "THE #1 EXAM TRAP: Putting a `-` before `podSelector:` under `from:` turns an **AND** into an **OR** (accidentally allowing EVERY pod in the matching namespace!). Also: Kubernetes auto-adds `kubernetes.io/metadata.name=<ns>` on every namespace.",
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

which etcdutl etcdctl                         # etcd v3.6+: ONLY etcdutl can restore / show status
etcdutl snapshot status /opt/etcd-backup.db --write-out=table

# 3. Restore snapshot to a NEW clean data-dir (etcdutl works offline: no endpoint or certs)
etcdutl snapshot restore /opt/etcd-backup.db \
  --data-dir=/var/lib/etcd-restored

# 4. Point /etc/kubernetes/manifests/etcd.yaml hostPath 'etcd-data' to /var/lib/etcd-restored
# Edit volumes -> name: etcd-data -> hostPath -> path: /var/lib/etcd-restored
# Wait ~30s for kubelet to restart etcd, then verify:
crictl ps | grep etcd
k get pods -A`,
    deepDive: "Note: `etcd` backup/restore is no longer a formally named CKA competency after the Feb 2025 update, but it takes 10 minutes to master, candidates still encounter it, and it is core production DR knowledge. Restoring to a fresh `--data-dir` avoids WAL corruption and triggers kubelet to restart etcd automatically.",
    traps: "etcd v3.6 (used by current Kubernetes) REMOVED `etcdctl snapshot restore` and `etcdctl snapshot status` — use `etcdutl`, which reads files offline (the `ETCDCTL_API` variable doesn't apply to it). `etcdctl snapshot save` still connects to the live endpoint with certs. Check `which etcdutl etcdctl` on the node, and remember to edit `volumes[].hostPath.path` in `etcd.yaml`.",
    docLabel: "Kubernetes Docs: Operating etcd",
    docUrl: "https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/"
  },
  {
    id: "pb-cka-upgrade",
    cert: "CKA",
    domain: "Cluster Architecture",
    title: "kubeadm Cluster Upgrade — Kubernetes v1.37 (Control Plane & Workers)",
    trigger: "Upgrading a Kubernetes cluster by one minor version (e.g., v1.36 -> v1.37) with minimal workload disruption.",
    commands: String.raw`# === STEP 1: Control Plane Node (e.g. v1.36.x -> v1.37.x) ===
k drain controlplane --ignore-daemonsets --delete-emptydir-data

# Update apt repo minor version URL from /v1.36/ to /v1.37/ in /etc/apt/sources.list.d/kubernetes.list
sed -i 's/v1\.36/v1.37/g' /etc/apt/sources.list.d/kubernetes.list
apt-get update
apt-cache madison kubeadm | head -n 5

# Upgrade kubeadm FIRST
apt-mark unhold kubeadm && apt-get install -y kubeadm='1.37.x-*' && apt-mark hold kubeadm
kubeadm version
kubeadm upgrade plan
kubeadm upgrade apply v1.37.x

# Upgrade kubelet & kubectl
apt-mark unhold kubelet kubectl && \
  apt-get install -y kubelet='1.37.x-*' kubectl='1.37.x-*' && \
  apt-mark hold kubelet kubectl
systemctl daemon-reload && systemctl restart kubelet
k uncordon controlplane

# === STEP 2: Each Worker Node ===
# On control plane:
k drain node01 --ignore-daemonsets --delete-emptydir-data
# SSH to node01 (update kubernetes.list to v1.37 if crossing minor version):
sed -i 's/v1\.36/v1.37/g' /etc/apt/sources.list.d/kubernetes.list
apt-get update
apt-mark unhold kubeadm && apt-get install -y kubeadm='1.37.x-*' && apt-mark hold kubeadm
kubeadm upgrade node
apt-mark unhold kubelet kubectl && \
  apt-get install -y kubelet='1.37.x-*' kubectl='1.37.x-*' && \
  apt-mark hold kubelet kubectl
systemctl daemon-reload && systemctl restart kubelet
# Back on control plane:
k uncordon node01
k get nodes`,
    deepDive: "Kubernetes version skew policy mandates `kube-apiserver` must be >= `kubelet`. Control plane upgrades run `kubeadm upgrade apply` on the first CP node and `kubeadm upgrade node` on secondary CPs and worker nodes.",
    traps: "Forgetting to `uncordon` leaves the node `SchedulingDisabled`! Also forgetting to update `/etc/apt/sources.list.d/kubernetes.list` when crossing minor versions means `apt-cache madison` won't see v1.37 packages.",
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

# 5. Recent-release node checks (v1.35+)
stat -fc %T /sys/fs/cgroup                    # must be cgroup2fs: kubelet refuses cgroup v1 by default
containerd --version                          # Kubernetes v1.36+ needs containerd 2.x
grep -n -E 'SystemdCgroup|disabled_plugins' /etc/containerd/config.toml   # 'cri' must not be disabled

# 6. If control-plane API server is down, use crictl directly!
crictl ps -a
crictl logs --tail=50 <apiserver-container-id>
ls -la /etc/kubernetes/manifests/`,
    deepDive: "`kubelet` reports node heartbeats (`Lease` objects in `kube-node-lease`) every 10s. If kubelet dies, loses its client cert, cannot talk to `containerd`, or lacks a working CNI plugin, the node flips to `NotReady` after 40s.",
    traps: "After fixing `/etc/systemd/system/kubelet.service.d/10-kubeadm.conf` or `/var/lib/kubelet/config.yaml`, you MUST run `systemctl daemon-reload && systemctl restart kubelet` and `systemctl enable kubelet`.",
    docLabel: "Kubernetes Docs: Troubleshoot Clusters",
    docUrl: "https://kubernetes.io/docs/tasks/debug/debug-cluster/"
  },
  {
    id: "pb-cka-hpa-crd",
    cert: "CKA",
    domain: "Workloads & Scheduling",
    title: "HPA v2 Autoscaling, Metrics Server & CRDs",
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

# 3. Inspect CRDs & Custom Resources
k get crd
k api-resources --namespaced=true
k explain <custom-resource-kind>.spec`,
    deepDive: "HPA calculates `desiredReplicas = ceil[currentReplicas * (currentMetricValue / desiredMetricValue)]` using metrics scraped from `metrics-server` (which queries kubelet's Summary API).",
    traps: "If `k get hpa` shows `<unknown>/60%`, check TWO things: (1) does the Deployment's container specify `resources.requests.cpu`? (HPA computes percentage of REQUEST, not limit!) and (2) is `metrics-server` healthy?",
    docLabel: "Kubernetes Docs: HorizontalPodAutoscaler",
    docUrl: "https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/"
  },
  {
    id: "pb-cka-csr-quota-priority",
    cert: "CKA",
    domain: "Cluster Architecture",
    title: "User Onboarding (CSR + Kubeconfig), PriorityClass, LimitRange & ResourceQuota",
    trigger: "Granting a new developer X.509 certificate access via CertificateSigningRequest, or governing namespace resources and Pod priority.",
    commands: String.raw`# ===== 1. CREATE USER VIA CertificateSigningRequest (CSR) + KUBECONFIG =====
openssl genrsa -out jane.key 2048
openssl req -new -key jane.key -out jane.csr -subj "/CN=jane/O=developers"
CSR_B64=$(base64 -w 0 < jane.csr)

cat <<EOF | k apply -f -
apiVersion: certificates.k8s.io/v1
kind: CertificateSigningRequest
metadata:
  name: jane
spec:
  request: $CSR_B64
  signerName: kubernetes.io/kube-apiserver-client
  expirationSeconds: 86400
  usages: ["client auth"]
EOF

k certificate approve jane
k get csr jane -o jsonpath='{.status.certificate}' | base64 -d > jane.crt

# Build standalone kubeconfig for jane & bind least-privilege RBAC:
k config set-credentials jane --client-certificate=jane.crt --client-key=jane.key --embed-certs=true
k config set-context jane-ctx --cluster=kubernetes --user=jane --namespace=dev
k create role dev-pods --verb=get,list,create --resource=pods -n dev
k create rolebinding jane-dev --role=dev-pods --user=jane -n dev
k auth can-i create pods -n dev --as=jane

# ===== 2. PriorityClass, LimitRange & ResourceQuota =====
apiVersion: scheduling.k8s.io/v1
kind: PriorityClass
metadata:
  name: high-priority
value: 1000000
globalDefault: false
preemptionPolicy: PreemptLowerPriority
---
apiVersion: v1
kind: LimitRange
metadata:
  name: default-limits
  namespace: dev
spec:
  limits:
  - type: Container
    default: { cpu: "200m", memory: "256Mi" }
    defaultRequest: { cpu: "100m", memory: "128Mi" }
---
apiVersion: v1
kind: ResourceQuota
metadata:
  name: dev-quota
  namespace: dev
spec:
  hard:
    pods: "10"
    requests.cpu: "2"
    limits.memory: "4Gi"`,
    deepDive: "Kubernetes has no `User` API object — X.509 client certificates signed by the cluster CA (`signerName: kubernetes.io/kube-apiserver-client`) encode the username in `CN` (`jane`) and groups in `O` (`developers`). Once a `ResourceQuota` specifies CPU/memory, every new Pod in that namespace MUST declare requests/limits (or inherit them from a `LimitRange`).",
    traps: "Forgetting `base64 -w 0` (single-line base64 with no line wraps) breaks the CSR YAML! Also remember `usages: [\"client auth\"]` (not `server auth`).",
    docLabel: "Kubernetes Docs: Manage TLS Certificates / CSR",
    docUrl: "https://kubernetes.io/docs/reference/access-authn-authz/certificate-signing-requests/"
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

# Make a StorageClass the cluster default (and unset any old default first!)
k annotate sc fast-ssd storageclass.kubernetes.io/is-default-class="true" --overwrite

# Static PV + PVC match checklist:
# 1. storageClassName MUST match exactly (even "" if static with no SC)
# 2. accessModes (ReadWriteOnce / ReadOnlyMany / ReadWriteMany) must be compatible
# 3. PV capacity >= PVC requested storage
# 4. volumeBindingMode: WaitForFirstConsumer stays Pending until a Pod mounts it!

# Expand a PVC (requires allowVolumeExpansion: true on StorageClass)
k patch pvc app-data -p '{"spec":{"resources":{"requests":{"storage":"5Gi"}}}}'`,
    deepDive: "Dynamic provisioning lets a `StorageClass` CSI provisioner auto-create a PV when a PVC is requested. `reclaimPolicy: Retain` preserves data (PV enters `Released` state after PVC deletion and requires clearing `spec.claimRef` before reuse), whereas `Delete` destroys the backing disk.",
    traps: "With TWO StorageClasses annotated `is-default-class=true`, Kubernetes silently uses the MOST RECENTLY CREATED one for PVCs that omit `storageClassName` — PVCs are not rejected, but behaviour gets unpredictable. Always unset the old default (`is-default-class=\"false\"`) so exactly one remains.",
    docLabel: "Kubernetes Docs: Persistent Volumes",
    docUrl: "https://kubernetes.io/docs/concepts/storage/persistent-volumes/"
  },
  {
    id: "pb-cka-scheduling",
    cert: "CKA",
    domain: "Workloads & Scheduling",
    title: "Taints, Tolerations, Node/Pod Affinity & Static Pods",
    trigger: "Forcing pods onto specific nodes, dedicating nodes to workloads, or creating node static pods.",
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
    deepDive: "`NoSchedule` blocks new pods; `NoExecute` ALSO evicts existing running pods without a matching toleration. Static Pods bypass `kube-scheduler` entirely and are managed directly by the local node's `kubelet`.",
    traps: "Tolerations alone do NOT pin a pod to a tainted node — pair a toleration with `nodeSelector` or `nodeAffinity` to guarantee placement.",
    docLabel: "Kubernetes Docs: Taints and Tolerations",
    docUrl: "https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/"
  },

  // ==================== CKS PLAYBOOKS (15) ====================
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
    deepDive: "RBAC is strictly additive (no `Deny` rules). Binding a `ClusterRole` with a `RoleBinding` restricts its permissions to that single namespace (great for reusable templates), while a `ClusterRoleBinding` grants cluster-wide access.",
    traps: "Granting `list` or `watch` on `secrets` lets a subject read ALL secrets in the namespace, bypassing `resourceNames`! And `automountServiceAccountToken` set on a Pod overrides the ServiceAccount setting.",
    docLabel: "Kubernetes Docs: Using RBAC Authorization",
    docUrl: "https://kubernetes.io/docs/reference/access-authn-authz/rbac/"
  },
  {
    id: "pb-cks-noderestriction-tokens-tls",
    cert: "CKS",
    domain: "Cluster Hardening",
    title: "NodeRestriction Admission, Short-Lived Tokens & Complete Ingress TLS + curl --resolve",
    trigger: "Preventing compromised worker nodes from modifying other nodes, issuing short-lived SA tokens, or configuring & testing HTTPS Ingress.",
    commands: String.raw`# ===== 1. NodeRestriction ADMISSION PLUGIN (vs Node AUTHORIZER!) =====
# In /etc/kubernetes/manifests/kube-apiserver.yaml:
#   - --authorization-mode=Node,RBAC               # Authorizer (AuthZ stage)
#   - --enable-admission-plugins=NodeRestriction   # Admission Plugin (Validating stage)
# NodeRestriction restricts a kubelet (system:node:<name>) to modifying ONLY its own
# Node object and Pod objects bound to itself (blocks modifying other nodes/taints/labels!).

# ===== 2. SHORT-LIVED BOUND SERVICEACCOUNT TOKENS =====
# Issue a time-bounded JWT (TokenRequest API — avoids static long-lived Secrets!)
TOKEN=$(k create token app-sa -n prod --duration=10m)
# Test token against API server:
curl -sk -H "Authorization: Bearer $TOKEN" https://127.0.0.1:6443/api/v1/namespaces/prod/pods

# ===== 3. COMPLETE INGRESS TLS YAML + curl -k --resolve VERIFICATION =====
k create secret tls web-tls --cert=server.crt --key=server.key -n web

cat <<'EOF' | k apply -f -
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: secure-web
  namespace: web
spec:
  ingressClassName: nginx
  tls:
  - hosts:
    - app.example.com
    secretName: web-tls
  rules:
  - host: app.example.com
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: web-svc
            port:
              number: 80
EOF

# Verify HTTPS termination + SNI + Host routing without editing /etc/hosts:
ING_IP=$(k get ing secure-web -n web -o jsonpath='{.status.loadBalancer.ingress[0].ip}')
curl -kv --resolve app.example.com:443:$ING_IP https://app.example.com/`,
    deepDive: "`Node` is an **authorization mode** (grants kubelets permission to read Secrets/ConfigMaps for pods scheduled to them), whereas `NodeRestriction` is a **validating admission controller** that stops a compromised kubelet from tampering with other nodes or setting restricted `node-restriction.kubernetes.io/` labels.",
    traps: "For Ingress TLS, the `kubernetes.io/tls` Secret MUST live in the **same namespace** as the Ingress resource, and `spec.tls[].hosts` must match `spec.rules[].host`.",
    docLabel: "Kubernetes Docs: NodeRestriction Admission",
    docUrl: "https://kubernetes.io/docs/reference/access-authn-authz/admission-controllers/#noderestriction"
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
    deepDive: "Pod Security Admission (PSA) is built directly into `kube-apiserver` and replaces removed PodSecurityPolicy. `restricted` enforces non-root execution, `allowPrivilegeEscalation: false`, dropping `ALL` Linux capabilities, and `RuntimeDefault`/`Localhost` seccomp.",
    traps: "Standard `nginx` writes to `/var/cache/nginx` and `/var/run` as root — under `readOnlyRootFilesystem: true` + `runAsNonRoot: true`, mount writable `emptyDir` volumes there or use an unprivileged image on port 8080.",
    docLabel: "Kubernetes Docs: Pod Security Standards",
    docUrl: "https://kubernetes.io/docs/concepts/security/pod-security-standards/"
  },
  {
    id: "pb-cks-etcd-encrypt",
    cert: "CKS",
    domain: "Minimize Microservice Vulnerabilities",
    title: "Encrypting Secrets at Rest (`kms` v2, `secretbox`, `aesgcm` vs `aescbc`)",
    trigger: "Enabling encryption at rest for Secrets in etcd and re-encrypting existing plaintext secrets using recommended providers.",
    commands: String.raw`# 1. Generate a 32-byte base64 key
head -c 32 /dev/urandom | base64

# 2. Create /etc/kubernetes/enc/enc.yaml (FIRST provider encrypts new writes!)
# Provider ranking per K8s docs: kms v2 (strongest) > secretbox (XSalsa20+Poly1305) >
# aesgcm (ONLY with automated key rotation; keys must rotate every 200k writes) > aescbc (weak: padding oracle).
# On the exam, use exactly the provider the task names!
apiVersion: apiserver.config.k8s.io/v1
kind: EncryptionConfiguration
resources:
  - resources:
      - secrets
    providers:
      - secretbox:          # strongest local static-key provider
          keys:
            - name: key1
              secret: <BASE64_32BYTE_KEY>
      # Alternatives: kms (apiVersion: v2, external KMS) or aesgcm (needs automated key rotation)
      # - aesgcm:
      #     keys: [{ name: key1, secret: <BASE64_32BYTE_KEY> }]
      # - kms:
      #     apiVersion: v2
      #     name: my-kms
      #     endpoint: unix:///var/run/kmsplugin/socket.sock
      - identity: {}        # MUST BE LAST: fallback to read legacy plaintext secrets

# 3. Backup & edit /etc/kubernetes/manifests/kube-apiserver.yaml:
#    - Add flag: --encryption-provider-config=/etc/kubernetes/enc/enc.yaml
#    - Add volumeMount: name: enc, mountPath: /etc/kubernetes/enc, readOnly: true
#    - Add volume: name: enc, hostPath: { path: /etc/kubernetes/enc, type: DirectoryOrCreate }

# 4. Re-encrypt ALL existing Secrets so none remain plaintext in etcd!
k get secrets --all-namespaces -o json | k replace -f -

# 5. Verify ciphertext prefix 'k8s:enc:secretbox:v1:key1' in etcd
ETCDCTL_API=3 etcdctl get /registry/secrets/default/my-secret \
  --endpoints=https://127.0.0.1:2379 \
  --cacert=/etc/kubernetes/pki/etcd/ca.crt \
  --cert=/etc/kubernetes/pki/etcd/server.crt \
  --key=/etc/kubernetes/pki/etcd/server.key | hexdump -C`,
    deepDive: "`kube-apiserver` encrypts Secret objects right before writing to etcd and decrypts on GET. **Provider trade-offs:** `kms` v2 is strongest (envelope encryption backed by external HSM/cloud KMS); `secretbox` is strongest local static-key option; `aesgcm` is fast, but the docs advise against it unless an automated key rotation scheme exists; `aescbc` is weak (padding oracle) — use it only when a task explicitly asks for it.",
    traps: "Putting `identity: {}` FIRST disables encryption for all new writes! Always back up `kube-apiserver.yaml` outside `/etc/kubernetes/manifests/` and add BOTH `volume` and `volumeMount`.",
    docLabel: "Kubernetes Docs: Encrypting Confidential Data at Rest",
    docUrl: "https://kubernetes.io/docs/tasks/administer-cluster/encrypt-data/"
  },
  {
    id: "pb-cks-audit-logging",
    cert: "CKS",
    domain: "Monitoring, Logging & Runtime",
    title: "Kubernetes API Server Audit Logging",
    trigger: "Recording who accessed Secrets, deleted Pods, or modified Deployments in a structured JSON audit log.",
    commands: String.raw`# 1. Create /etc/kubernetes/audit/policy.yaml (FIRST matching rule wins!)
apiVersion: audit.k8s.io/v1
kind: Policy
omitStages:
  - "RequestReceived"
rules:
  # Log Secret & ConfigMap access at Metadata ONLY (never leak secret bodies!)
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
    - group: "apps"
      resources: ["deployments"]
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
    deepDive: "Audit levels from quietest to loudest: `None` -> `Metadata` (who/what/when, no body) -> `Request` (metadata + request body) -> `RequestResponse` (metadata + request + response bodies). Rules evaluate top-to-bottom; first match wins.",
    traps: "Forgetting to mount `/var/log/kubernetes/audit` as writable (`readOnly: false`) makes logs vanish inside the container layer! Remember Deployments live in `group: \"apps\"` while Pods & Secrets live in core `group: \"\"`.",
    docLabel: "Kubernetes Docs: Auditing",
    docUrl: "https://kubernetes.io/docs/tasks/debug/debug-cluster/audit/"
  },
  {
    id: "pb-cks-falco",
    cert: "CKS",
    domain: "Monitoring, Logging & Runtime",
    title: "Modern Falco (`falco-modern-bpf`, `override:` Syntax & Custom Rules)",
    trigger: "Detecting container shells or sensitive file reads (/etc/shadow), or overriding a default rule's output/priority cleanly.",
    commands: String.raw`# 1. Identify which Falco systemd unit is running (modern Falco often uses falco-modern-bpf!)
systemctl list-units '*falco*'
systemctl status falco-modern-bpf falco --no-pager
journalctl -u falco-modern-bpf -n 50 --no-pager   # or: journalctl -u falco -n 50

# 2. Modern 'override:' syntax in /etc/falco/falco_rules.local.yaml
#    (Cleanly replaces ONLY output/priority of an existing rule without duplicating condition!)
- rule: Read sensitive file untrusted
  output: >
    %evt.time,%user.uid,%proc.name,%k8s.pod.name,%k8s.ns.name,%fd.name
  priority: CRITICAL
  override:
    output: replace
    priority: replace

# 3. Or define a brand-new custom rule in /etc/falco/falco_rules.local.yaml:
- rule: Container Read Shadow
  desc: Detect any container process reading /etc/shadow
  condition: >
    open_read and container and fd.name = /etc/shadow
  output: >
    %evt.time,%user.uid,%proc.name,%k8s.pod.name,%k8s.ns.name,%container.id
  priority: CRITICAL
  tags: [filesystem, cks]

# 4. Validate BEFORE restarting Falco!
falco -V /etc/falco/falco_rules.local.yaml
systemctl restart falco-modern-bpf   # or: systemctl restart falco`,
    deepDive: "Falco hooks Linux syscalls via modern eBPF (`falco-modern-bpf`) and enriches events with containerd/K8s metadata. The `override:` block (`replace` or `append`) lets you modify an existing vendor rule's `output`, `priority`, or `condition` cleanly in `falco_rules.local.yaml`.",
    traps: "Check `systemctl list-units '*falco*'` first — restarting `falco` does nothing if the host runs `falco-modern-bpf.service`! Always validate with `falco -V` and match the EXACT comma-separated `output:` fields requested by exam graders.",
    docLabel: "Falco Official Docs (Exam Allowed)",
    docUrl: "https://falco.org/docs/concepts/rules/"
  },
  {
    id: "pb-cks-apparmor-seccomp",
    cert: "CKS",
    domain: "System Hardening",
    title: "AppArmor (`/proc/1/attr/current` Proof) & Seccomp Kernel Hardening",
    trigger: "Restricting container file writes/capabilities (AppArmor) or filtering Linux syscalls (Seccomp).",
    commands: String.raw`# ===== APPARMOR (Load on EVERY worker node where pod may run!) =====
aa-status
apparmor_parser -q /etc/apparmor.d/deny-write

# Apply AppArmor in Pod/Container YAML (K8s 1.30+ GA field)
spec:
  containers:
  - name: app
    image: busybox:1.36
    securityContext:
      appArmorProfile:
        type: Localhost
        localhostProfile: deny-write   # matches profile name inside file!

# TRUE PROOF AppArmor is enforcing (works even with readOnlyRootFilesystem: true!):
k exec <pod> -n <ns> -- cat /proc/1/attr/current
# Expected output: deny-write (enforce)

# ===== SECCOMP =====
# Custom seccomp JSON profiles live under /var/lib/kubelet/seccomp/
ls -la /var/lib/kubelet/seccomp/profiles/audit.json

spec:
  securityContext:
    seccompProfile:
      type: Localhost
      localhostProfile: profiles/audit.json   # relative to /var/lib/kubelet/seccomp/
      # OR built-in safe default: type: RuntimeDefault`,
    deepDive: "Seccomp restricts which Linux syscalls a container can invoke (`RuntimeDefault` blocks ~44 dangerous syscalls like `ptrace`, `mount`, `reboot`). AppArmor enforces path-based MAC rules. Reading `/proc/1/attr/current` queries the Linux kernel directly for PID 1's active AppArmor confinement profile.",
    traps: "Testing `touch /tmp/x` on a pod with `readOnlyRootFilesystem: true` fails even if AppArmor is completely broken! Always verify via `cat /proc/1/attr/current` showing `<profile> (enforce)` (and/or test writes on a writable `emptyDir` mount).",
    docLabel: "Kubernetes Docs: Seccomp & AppArmor",
    docUrl: "https://kubernetes.io/docs/tutorials/security/seccomp/"
  },
  {
    id: "pb-cks-supply-chain",
    cert: "CKS",
    domain: "Supply Chain Security",
    title: "Trivy Vulnerability Scanning & SBOM Auditing (Know Flags via `--help`!)",
    trigger: "Finding CRITICAL CVEs in running pods/initContainers, deleting vulnerable workloads, or exporting SPDX/CycloneDX SBOMs.",
    commands: String.raw`# IMPORTANT: Trivy web docs are NOT allowed in CKS — use 'trivy --help' / 'trivy image --help'!
trivy image --help

# 1. List EVERY pod + both containers AND initContainers in namespace 'prod'
k get pods -n prod -o jsonpath='{range .items[*]}{.metadata.name}{"\t"}{.spec.containers[*].image}{" "}{.spec.initContainers[*].image}{"\n"}{end}'

# 2. Scan image for CRITICAL CVEs (exit-code 1 if found — great for scripting!)
trivy image --severity CRITICAL --exit-code 1 --quiet nginx:1.25
#    add --ignore-unfixed ONLY if the task says "fixable" (it hides unfixed CVEs);
#    in an offline environment, check 'trivy image --help' for --skip-db-update

# 3. Generate & scan SBOMs in SPDX or CycloneDX JSON format
trivy image --format spdx-json -o /tmp/app-sbom.spdx.json alpine:3.20
trivy image --format cyclonedx -o /tmp/app-sbom.cdx.json alpine:3.20
trivy sbom /tmp/app-sbom.spdx.json

# 4. Static analysis on Kubernetes manifests & Dockerfiles
trivy config ./manifests/
kubesec scan pod.yaml`,
    deepDive: "Trivy scans OS packages AND language dependencies (Go, Python, Node, Java) against vulnerability databases, and can both generate and scan SPDX/CycloneDX SBOMs offline.",
    traps: "Trivy docs (`trivy.dev`) are **NOT** on the CKS allowed browser list — practice using `trivy image --help` in the terminal! Also never forget to inspect `initContainers` when hunting vulnerable images across a namespace.",
    docLabel: "Official LF Allowed Resources Policy",
    docUrl: "https://docs.linuxfoundation.org/tc-docs/certification/certification-resources-allowed"
  },
  {
    id: "pb-cks-bom-cosign-dockerfile",
    cert: "CKS",
    domain: "Supply Chain Security",
    title: "`bom` CLI SBOMs (Allowed Docs!), `cosign` Signing & Hardened Dockerfile (Before/After)",
    trigger: "Generating SPDX SBOMs with Kubernetes SIG's `bom`, verifying `cosign` image signatures, or hardening a vulnerable Dockerfile.",
    commands: String.raw`# ===== 1. KUBERNETES 'bom' CLI (Docs ARE Allowed in CKS!) =====
bom generate --image registry.k8s.io/kube-apiserver:v1.37.0 --output /tmp/apiserver.spdx
bom generate --image alpine:3.20 --format json --output /tmp/alpine.spdx.json
bom document outline /tmp/apiserver.spdx

# ===== 2. COSIGN KEY SIGNING & VERIFICATION =====
cosign generate-key-pair                       # creates cosign.key + cosign.pub
cosign sign --key cosign.key registry.local/app@sha256:<digest>
cosign verify --key cosign.pub registry.local/app@sha256:<digest>

# ===== 3. HARDENED DOCKERFILE (BEFORE vs AFTER) =====
# --- INSECURE BEFORE ---
# FROM ubuntu:latest            # mutable tag, huge OS + shell + apt
# WORKDIR /app
# COPY . .                      # copies secrets/.git, leaves Go compiler in final image
# RUN apt-get update && apt-get install -y curl golang && go build -o server .
# USER root                     # runs as UID 0!
# CMD ["./server"]

# --- HARDENED AFTER (Multi-stage + Distroless + Digest Pin + Non-Root) ---
FROM golang:1.24@sha256:<builder-digest> AS builder
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY main.go ./
RUN CGO_ENABLED=0 GOOS=linux go build -ldflags="-s -w" -o /out/server .

FROM gcr.io/distroless/static-debian12:nonroot@sha256:<distroless-digest>
COPY --from=builder /out/server /server
USER 65532:65532
ENTRYPOINT ["/server"]`,
    deepDive: "`bom` is the official Kubernetes Release Engineering SPDX SBOM tool (and its CLI reference IS allowed in the CKS browser). Multi-stage + distroless builds eliminate compilers, shells (`/bin/sh`), and package managers from runtime images while `@sha256:` pinning prevents mutable tag hijacking.",
    traps: "Always pin base images by `@sha256:` digest rather than `:latest` or mutable tags, set a numeric non-root `USER` (required so Kubernetes `runAsNonRoot: true` can verify non-root statically), and never bake secrets into `ENV`/`ARG`/`COPY` layers.",
    docLabel: "Kubernetes bom CLI Reference (Exam Allowed)",
    docUrl: "https://kubernetes-sigs.github.io/bom/cli-reference/"
  },
  {
    id: "pb-cks-vap-registry",
    cert: "CKS",
    domain: "Supply Chain Security",
    title: "Enforcing Allowed Registries via `ValidatingAdmissionPolicy` (CEL)",
    trigger: "Blocking unapproved container image registries natively inside `kube-apiserver` without deploying external webhooks.",
    commands: String.raw`# 1. ValidatingAdmissionPolicy: every container & initContainer image must start with registry.internal/
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicy
metadata:
  name: allow-only-internal-registry
spec:
  failurePolicy: Fail
  matchConstraints:
    resourceRules:
    - apiGroups: [""]
      apiVersions: ["v1"]
      operations: ["CREATE", "UPDATE"]
      resources: ["pods"]
  validations:
  - expression: >
      object.spec.containers.all(c, c.image.startsWith('registry.internal/')) &&
      (!has(object.spec.initContainers) ||
        object.spec.initContainers.all(c, c.image.startsWith('registry.internal/')))
    message: "All container images must come from registry.internal/"
---
# 2. Bind policy to namespaces labeled policy=strict (or cluster-wide by omitting namespaceSelector)
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicyBinding
metadata:
  name: allow-only-internal-registry-binding
spec:
  policyName: allow-only-internal-registry
  validationActions: [Deny]
  matchResources:
    namespaceSelector:
      matchLabels:
        policy: strict`,
    deepDive: "`ValidatingAdmissionPolicy` (GA since K8s 1.30) runs CEL expressions in-process inside `kube-apiserver` during the Validating Admission stage—zero webhook latency, zero certificate management, and native `Deny`/`Warn`/`Audit` actions.",
    traps: "Always check `initContainers` (guarded with `!has(object.spec.initContainers) || ...` so Pods without initContainers don't error!) and remember `ephemeralContainers` or `Deployments` (`object.spec.template.spec.containers`) if the prompt targets Deployments instead of Pods.",
    docLabel: "Kubernetes Docs: Validating Admission Policy",
    docUrl: "https://kubernetes.io/docs/reference/access-authn-authz/validating-admission-policy/"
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
k run test --image=nginx:latest   # should be Forbidden!`,
    deepDive: "`ImagePolicyWebhook` intercepts Pod creation/update before persistence and sends an `ImageReview` JSON payload over HTTPS to an external scanner backend. Setting `defaultAllow: false` enforces **implicit deny (fail-closed)** if the scanner service is unreachable.",
    traps: "Verify ALL FOUR pieces: (1) `defaultAllow: false`, (2) valid HTTPS `server:` + certs in the webhook `kubeconfig`, (3) BOTH flags in `kube-apiserver.yaml`, AND (4) hostPath `volume` + `volumeMount` so `kube-apiserver` can read the config dir!",
    docLabel: "Kubernetes Docs: ImagePolicyWebhook",
    docUrl: "https://kubernetes.io/docs/reference/access-authn-authz/admission-controllers/#imagepolicywebhook"
  },
  {
    id: "pb-cks-kubebench-cis",
    cert: "CKS",
    domain: "Cluster Setup",
    title: "CIS Benchmark Remediation (`kube-bench`) & Binary Integrity",
    trigger: "Auditing master/worker/etcd hardening against the CIS Kubernetes Benchmark and fixing FAIL checks safely.",
    commands: String.raw`# 1. Run kube-bench against control plane, worker node, or etcd
kube-bench run --targets master
kube-bench run --targets node
kube-bench run --targets etcd

# Common CIS remediations:
# kube-apiserver: --profiling=false, --authorization-mode=Node,RBAC
# kube-controller-manager: --profiling=false, --use-service-account-credentials=true
# kube-scheduler: --profiling=false
# etcd: --client-cert-auth=true, --peer-client-cert-auth=true, --auto-tls=false
# kubelet (/var/lib/kubelet/config.yaml):
#   authentication.anonymous.enabled: false
#   authorization.mode: Webhook
#   readOnlyPort: 0
#   protectKernelDefaults: true

# 2. Verify Kubernetes binary cryptographic integrity via SHA512
sha512sum /usr/bin/kubelet
sha512sum /proc/$(pgrep -o kube-apiserver)/root/usr/local/bin/kube-apiserver   # binary inside a running static pod

# 3. Disable anonymous API access WITHOUT breaking probes (stable since v1.34)
#    /etc/kubernetes/auth/authn.yaml   (apiVersion v1beta1 on older clusters)
#    apiVersion: apiserver.config.k8s.io/v1
#    kind: AuthenticationConfiguration
#    anonymous:
#      enabled: true
#      conditions: [{ path: /livez }, { path: /readyz }, { path: /healthz }]
#    -> REMOVE --anonymous-auth, ADD --authentication-config=/etc/kubernetes/auth/authn.yaml
#       plus a volume + volumeMount for /etc/kubernetes/auth (readOnly)`,
    deepDive: "CIS Kubernetes Benchmark codifies hardening baselines for every control-plane and worker daemon. `kube-bench` inspects live process flags, config files, and file permissions (`chmod 600 /etc/kubernetes/manifests/*.yaml`) and prints exact remediation text for every `[FAIL]`.",
    traps: "MAJOR KUBEADM TRAP: Setting `--anonymous-auth=false` on `kube-apiserver` in a standard `kubeadm` cluster causes `kubelet`'s own unauthenticated `/livez` and `/readyz` HTTP probes to receive `401 Unauthorized`, putting `kube-apiserver` into an endless restart loop! Only disable anonymous auth on apiserver if probes are also updated or explicitly instructed (always disable anonymous auth on `kubelet`, however, via `authentication.anonymous.enabled: false`!). The modern fix is step 3: an `AuthenticationConfiguration` whose `anonymous.conditions` allow only the health endpoints — and you can't combine it with the `--anonymous-auth` flag.",
    docLabel: "Aqua Security: kube-bench Docs",
    docUrl: "https://aquasecurity.github.io/kube-bench/"
  },
  {
    id: "pb-cks-cilium-netpol",
    cert: "CKS",
    domain: "Cluster Setup",
    title: "`CiliumNetworkPolicy` (L3/L4/L7 HTTP & DNS Enforcement — Allowed Docs!)",
    trigger: "Enforcing L7 HTTP method/path rules, FQDN egress, or identity-based eBPF policies with Cilium.",
    commands: String.raw`# Inspect CiliumNetworkPolicies & Cilium endpoints
k get cnp,ccnp -A
k describe cnp api-l7-policy -n prod

# Example CiliumNetworkPolicy: L3/L4 pod identity + L7 HTTP GET /health & /api/* only!
apiVersion: cilium.io/v2
kind: CiliumNetworkPolicy
metadata:
  name: api-l7-policy
  namespace: prod
spec:
  endpointSelector:
    matchLabels:
      app: api
  ingress:
  - fromEndpoints:
    - matchLabels:
        app: web
        io.kubernetes.pod.namespace: frontend
    toPorts:
    - ports:
      - port: "8080"
        protocol: TCP
      rules:
        http:
        - method: "GET"
          path: "/api/.*"
        - method: "GET"
          path: "/health"
  egress:
  - toEndpoints:
    - matchLabels:
        k8s:io.kubernetes.pod.namespace: kube-system
        k8s-app: kube-dns
    toPorts:
    - ports:
      - port: "53"
        protocol: ANY
      rules:
        dns:
        - matchPattern: "*"`,
    deepDive: "Unlike standard Kubernetes `NetworkPolicy` (L3/L4 only), `CiliumNetworkPolicy` (`cilium.io/v2`) enforces L7 rules (`http` method/path/headers, `dns` `matchPattern`/`toFQDNs`, Kafka/gRPC) via eBPF + embedded Envoy, and `docs.cilium.io` IS allowed during the CKS exam!",
    traps: "In `CiliumNetworkPolicy`, `port:` is a **string** (`\"8080\"`, not integer `8080`), and cross-namespace pod selection uses the special label `io.kubernetes.pod.namespace: <ns>` inside `fromEndpoints[].matchLabels`!",
    docLabel: "Cilium Official Docs (Exam Allowed)",
    docUrl: "https://docs.cilium.io/en/stable/security/policy/"
  },
  {
    id: "pb-cks-cilium-istio-sandbox",
    cert: "CKS",
    domain: "Minimize Microservice Vulnerabilities",
    title: "Cilium Pod-to-Pod Encryption, Istio (`security.istio.io/v1`) STRICT mTLS & gVisor",
    trigger: "Enforcing encrypted Pod-to-Pod traffic across nodes or isolating untrusted workloads in a sandboxed runtime.",
    commands: String.raw`# ===== 1. CILIUM TRANSPARENT ENCRYPTION (CLI vs Agent Pod!) =====
cilium status
cilium encryption status                                    # Cilium CLI command
k -n kube-system exec ds/cilium -- cilium-dbg encrypt status  # inside Cilium agent pod
k get cm cilium-config -n kube-system -o yaml | grep -i encrypt

# ===== 2. ISTIO STRICT mTLS (GA apiVersion: security.istio.io/v1) =====
k label ns payments istio-injection=enabled --overwrite
cat <<'EOF' | k apply -f -
apiVersion: security.istio.io/v1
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
    deepDive: "By default, pod-to-pod traffic crosses nodes in **plaintext**. Cilium encrypts node-to-node packets transparently at L3/L4 via WireGuard/IPsec in eBPF (no sidecars). Istio enforces L7 mutual TLS via Envoy sidecars (`PeerAuthentication` `STRICT`). `RuntimeClass` routes container creation to a sandboxed handler like `runsc` configured in `/etc/containerd/config.toml`.",
    traps: "Note the exact Cilium command difference: `cilium encryption status` with the CLI vs `cilium-dbg encrypt status` inside the agent pod! For Istio, use GA `security.istio.io/v1` and restart existing pods after adding `istio-injection=enabled` so sidecars inject.",
    docLabel: "Istio PeerAuthentication Docs (Exam Allowed)",
    docUrl: "https://istio.io/latest/docs/reference/config/security/peer_authentication/"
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

# 3. Isolate without destroying forensic state: apply a deny-all NetworkPolicy to its label!`,
    deepDive: "Cloud providers expose node IAM tokens at `http://169.254.169.254/latest/meta-data/`. If a web pod has an SSRF flaw, attackers steal node cloud credentials unless egress to `169.254.169.254/32` is blocked. During incident response, isolating with a deny-all NetworkPolicy preserves volatile memory/process forensics before deletion.",
    traps: "`0.0.0.0/0 except 169.254.169.254/32` keeps DNS and outbound traffic working while blocking only the metadata IP.",
    docLabel: "Kubernetes Docs: Securing a Cluster",
    docUrl: "https://kubernetes.io/docs/tasks/administer-cluster/securing-a-cluster/"
  }
];
