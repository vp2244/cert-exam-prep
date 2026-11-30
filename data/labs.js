window.EXAM_DATA = window.EXAM_DATA || {};

window.EXAM_DATA.labs = [
  // ==================== LFCS HANDS-ON DRILLS (21) ====================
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
    hint: "Validate SSH config with `sshd -t` BEFORE reloading! Name the drop-in `00-…` — sshd keeps the FIRST value it reads, and Ubuntu's `50-cloud-init.conf` sets `PasswordAuthentication yes`. On Ubuntu the unit is `ssh`, not `sshd`. Always explicitly allow 8080/tcp, 4505/tcp, 4506/tcp so you never break the exam harness.",
    solution: String.raw`# 1. SSH hardening drop-in (00- so it is read BEFORE 50-cloud-init.conf: first value wins)
cat <<'EOF' > /etc/ssh/sshd_config.d/00-hardening.conf
PermitRootLogin no
PasswordAuthentication no
PubkeyAuthentication yes
EOF
sshd -t && (systemctl reload ssh 2>/dev/null || systemctl reload sshd)   # Ubuntu: ssh, RHEL: sshd

# 2. Firewalld example (preserve 8080, 4505, 4506; redirect safe port 8888 -> 80!)
firewall-cmd --permanent --add-service=ssh --add-service=https
firewall-cmd --permanent --add-port=8080/tcp --add-port=4505/tcp --add-port=4506/tcp
firewall-cmd --permanent --add-port=8888/tcp
firewall-cmd --permanent --add-forward-port=port=8888:proto=tcp:toport=80
firewall-cmd --reload

# (If Ubuntu UFW, ALWAYS allow 22, 8080, 4505, 4506 BEFORE 'ufw enable'!
#  For the 8888 -> 80 redirect with ufw, see the "ufw Port Redirect" drill: /etc/ufw/before.rules)

# 3. Verify NTP
chronyc sources -v
timedatectl status`,
    verify: String.raw`sshd -T | grep -E 'permitrootlogin|passwordauthentication'   # both must say "no"
grep -rn PasswordAuthentication /etc/ssh/sshd_config /etc/ssh/sshd_config.d/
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
    hint: "Pair `cleanup.service` (Type=oneshot) with `cleanup.timer` (`OnCalendar=*-*-* 02:15:00`), enable `atd`, and use `podman run -d --restart=always -p 8889:80 -v /srv/www:/usr/share/nginx/html:ro,Z` — plus `systemctl enable --now podman-restart.service`, because podman has no daemon to restart containers at boot.",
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
  --restart=always nginx:1.27
systemctl enable --now podman-restart.service   # makes --restart=always survive a reboot`,
    verify: String.raw`systemctl list-timers cleanup.timer
atq
cat /etc/security/limits.d/99-alice.conf
podman ps --filter name=static-web && curl -s http://127.0.0.1:8889/
systemctl is-enabled podman-restart.service`
  },
  {
    id: "lab-lfcs-8",
    cert: "LFCS",
    domain: "Networking",
    weight: "High Weight (Networking 25%)",
    timeTarget: "10 min",
    title: "nftables NAT Masquerade + nginx Load-Balanced Reverse Proxy",
    scenario: "Enable IPv4 forwarding persistently and configure `nftables` to masquerade outbound traffic on `eth0` and redirect incoming TCP port `8888` to local port `80` (persisted in `/etc/nftables.conf`, leaving 8080/4505/4506 untouched!). Then configure `nginx` on port `80` as a round-robin load balancer forwarding to `127.0.0.1:9001` and `127.0.0.1:9002`.",
    hint: "Enable `net.ipv4.ip_forward = 1`, add `ip nat` prerouting/postrouting chains with `nft`, persist ONLY that table to `/etc/nftables.conf` (not the whole ruleset), and validate nginx with `nginx -t` before reloading — on Ubuntu, the stock default site already claims `default_server`.",
    solution: String.raw`# 1. Persistent IP forwarding
echo "net.ipv4.ip_forward = 1" > /etc/sysctl.d/99-nat.conf
sysctl --system

# 2. nftables NAT & redirect 8888 -> 80
nft add table ip nat
nft 'add chain ip nat prerouting { type nat hook prerouting priority dstnat; }'
nft 'add chain ip nat postrouting { type nat hook postrouting priority srcnat; }'
nft add rule ip nat prerouting tcp dport 8888 redirect to :80
nft add rule ip nat postrouting oifname "eth0" masquerade
# Persist ONLY this table (a full 'nft list ruleset' also captures ufw/docker/kube-proxy tables);
# the table/delete pair makes a reload idempotent without flushing other tables
{ echo '#!/usr/sbin/nft -f'; echo 'table ip nat'; echo 'delete table ip nat'; nft list table ip nat; } > /etc/nftables.conf
nft -c -f /etc/nftables.conf && systemctl enable nftables
# NOTE: prerouting never sees connections made FROM this host — test 8888 from another machine

# 3. nginx load-balanced reverse proxy
rm -f /etc/nginx/sites-enabled/default    # Debian/Ubuntu: stock site already has default_server on :80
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
nft -c -f /etc/nftables.conf && echo "boot file OK"
nginx -t && ss -tlnp | grep :80
# from ANOTHER host: curl -sI http://<this-host>:8888`
  },
  {
    id: "lab-lfcs-9",
    cert: "LFCS",
    domain: "Essential Commands",
    weight: "Medium Weight (Essential Commands + Storage)",
    timeTarget: "10 min",
    title: "Git Branch/Merge + OpenSSL CA-Signed CSR + NFS Server Export",
    scenario: "Part A: Initialize `/srv/config-repo`, commit `app.conf` on `main`, create branch `tls`, modify `app.conf`, commit, and merge `tls` back into `main`. Part B: Generate key `svc.key` + CSR `svc.csr` (`CN=svc.local`) and sign it using an existing local CA (`/root/ca.crt`, `/root/ca.key`) to produce `svc.crt`. Part C: Export `/srv/nfs/share` read-write to `192.168.1.0/24` in `/etc/exports`.",
    hint: "Add a SAN to the CSR (`-addext \"subjectAltName=DNS:svc.local\"`) and copy it when signing: `openssl x509 -req -in svc.csr -CA /root/ca.crt -CAkey /root/ca.key -CAcreateserial -copy_extensions copyall -out svc.crt -days 365`. Run `exportfs -rav` after editing `/etc/exports`.",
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
openssl req -new -key /tmp/svc.key -out /tmp/svc.csr -subj "/CN=svc.local" \
  -addext "subjectAltName=DNS:svc.local"
# x509 -req drops CSR extensions unless told to copy them (OpenSSL 3):
openssl x509 -req -in /tmp/svc.csr -CA /root/ca.crt -CAkey /root/ca.key \
  -CAcreateserial -copy_extensions copyall -out /tmp/svc.crt -days 365

# Part C: NFS server export
mkdir -p /srv/nfs/share
echo "/srv/nfs/share 192.168.1.0/24(rw,sync,no_subtree_check)" >> /etc/exports
exportfs -rav`,
    verify: String.raw`git -C /srv/config-repo log --oneline -n 3 && cat /srv/config-repo/app.conf
openssl verify -CAfile /root/ca.crt /tmp/svc.crt
openssl x509 -in /tmp/svc.crt -noout -ext subjectAltName   # DNS:svc.local
showmount -e localhost`
  },

  // ---------- LFCS gap-filler drills (added from the Nov 2026 content review) ----------
  {
    id: "lab-lfcs-10",
    cert: "LFCS",
    domain: "Operations Deployment",
    weight: "High Weight (Ops Deployment 25%)",
    timeTarget: "10 min",
    title: "Boot Targets, Persistent Kernel Arguments & Emergency-Mode fstab Recovery",
    scenario: "Make the host boot to `multi-user.target` by default, add the kernel argument `audit=1` to every kernel persistently, and recover a host that dropped into emergency mode because of a bad `/etc/fstab` line. Then rehearse the root-password reset for both distro families on a local VM.",
    hint: "Targets: `systemctl set-default`. Kernel args: `/etc/default/grub` + `update-grub` (Debian/Ubuntu) or `grubby --update-kernel=ALL --args=...` (RHEL). In the emergency shell, remount `/` read-write, fix fstab, and run `systemctl daemon-reload` before `mount -a`.",
    solution: String.raw`# 1. Default boot target
systemctl set-default multi-user.target

# 2. Persistent kernel argument
#    Debian/Ubuntu: edit /etc/default/grub -> GRUB_CMDLINE_LINUX="... audit=1"
update-grub
#    RHEL family:
grubby --update-kernel=ALL --args="audit=1"

# 3. Emergency shell after a bad fstab line
mount -o remount,rw /
vi /etc/fstab                  # fix or comment the line; add nofail for optional disks
systemctl daemon-reload        # systemd regenerates mount units from fstab
findmnt --verify && mount -a
systemctl default

# 4. Root password reset (needs the console — practise on a local VM)
#    Ubuntu/Debian: in GRUB press e, change "ro quiet splash" to "rw init=/bin/bash", Ctrl+X
passwd root && sync && exec /sbin/init
#    RHEL family: append rd.break to the linux line, Ctrl+X
mount -o remount,rw /sysroot && chroot /sysroot
passwd root && touch /.autorelabel
exit; exit`,
    verify: String.raw`systemctl get-default
grep -c 'audit=1' /boot/grub/grub.cfg        # Ubuntu
grubby --info=ALL | grep args                # RHEL
cat /proc/cmdline                            # after a reboot`,
    deepDive: "The remote exam terminal probably can't reach the GRUB menu, so expect config-level tasks (targets, /etc/default/grub, fstab). Forgetting `systemctl daemon-reload` after editing fstab is why `mount -a` can work while the next boot still uses stale mount units."
  },
  {
    id: "lab-lfcs-11",
    cert: "LFCS",
    domain: "Networking",
    weight: "High Weight (Networking 25%)",
    timeTarget: "12 min",
    title: "Persistent Addressing, Static Route, Bond & Bridge (netplan AND nmcli)",
    scenario: "On `eth1` set 192.168.50.10/24 and 2001:db8:50::10/64, DNS 192.168.50.1, and a static route to 10.20.0.0/24 via 192.168.50.1. Build `bond0` (active-backup) from eth2+eth3 with 10.10.10.5/24 and bridge `br0` on eth4 with 10.30.0.1/24. Set the hostname to `web01.example.lan`. Everything must survive a reboot.",
    hint: "First find which stack owns the interfaces (`ls /etc/netplan`, `nmcli dev status`, `networkctl list`). Netplan: one YAML with `ethernets`, `bonds`, `bridges`, then `netplan try`. nmcli: `con mod ... +ipv4.routes`, `con add type bond` + `master bond0` ports.",
    solution: String.raw`# ===== Ubuntu: netplan — /etc/netplan/60-exam.yaml (then chmod 600 it) =====
network:
  version: 2
  ethernets:
    eth1:
      dhcp4: false
      addresses: [192.168.50.10/24, "2001:db8:50::10/64"]
      nameservers:
        addresses: [192.168.50.1]
      routes:
        - to: 10.20.0.0/24
          via: 192.168.50.1
    eth2: {}
    eth3: {}
    eth4: {}
  bonds:
    bond0:
      interfaces: [eth2, eth3]
      addresses: [10.10.10.5/24]
      parameters:
        mode: active-backup
        mii-monitor-interval: 100
  bridges:
    br0:
      interfaces: [eth4]
      addresses: [10.30.0.1/24]

netplan generate && netplan try     # reverts after 120 s unless you confirm
netplan apply
hostnamectl set-hostname web01.example.lan

# ===== RHEL family: nmcli =====
nmcli con mod eth1 ipv4.method manual ipv4.addresses 192.168.50.10/24 ipv4.dns 192.168.50.1 \
  +ipv4.routes "10.20.0.0/24 192.168.50.1" ipv6.method manual ipv6.addresses 2001:db8:50::10/64
nmcli con up eth1
nmcli con add type bond con-name bond0 ifname bond0 bond.options "mode=active-backup,miimon=100" \
  ipv4.method manual ipv4.addresses 10.10.10.5/24
nmcli con add type ethernet con-name bond0-p1 ifname eth2 master bond0
nmcli con add type ethernet con-name bond0-p2 ifname eth3 master bond0
nmcli con add type bridge con-name br0 ifname br0 ipv4.method manual ipv4.addresses 10.30.0.1/24
nmcli con add type bridge-slave con-name br0-p1 ifname eth4 master br0
nmcli con up bond0 && nmcli con up br0`,
    verify: String.raw`ip -br addr && ip -6 addr show eth1
ip route get 10.20.0.5
cat /proc/net/bonding/bond0
bridge link
getent hosts web01.example.lan`,
    deepDive: "Editing the stack that doesn't own the interface persists nothing. Netplan ships examples under /usr/share/doc/netplan*, and `man nmcli-examples` is a complete offline cookbook — both usable in LFCS, where there is no browser."
  },
  {
    id: "lab-lfcs-12",
    cert: "LFCS",
    domain: "Operations Deployment",
    weight: "High Weight (Ops Deployment 25%)",
    timeTarget: "10 min",
    title: "SELinux: Enforce It & Make a Web Service Work (plus AppArmor Equivalent)",
    scenario: "The LFCS curriculum literally says \"Create and enforce MAC using SELinux\". Make SELinux enforcing persistently, serve content from `/srv/web`, let the web server listen on TCP 8088 and connect to a backend, then find and explain a denial.",
    hint: "`setenforce 1` + `/etc/selinux/config`; `semanage fcontext -a` + `restorecon -Rv`; `semanage port -a -t http_port_t`; `setsebool -P httpd_can_network_connect on`; `ausearch -m AVC | audit2why`.",
    solution: String.raw`getenforce; sestatus
setenforce 1                                  # switches between permissive and enforcing only
sed -i 's/^SELINUX=.*/SELINUX=enforcing/' /etc/selinux/config
#   if it was "disabled": set enforcing, touch /.autorelabel, reboot

semanage fcontext -a -t httpd_sys_content_t '/srv/web(/.*)?'
restorecon -Rv /srv/web
semanage port -a -t http_port_t -p tcp 8088   # -m instead of -a if the port already has a type
setsebool -P httpd_can_network_connect on
ausearch -m AVC -ts recent | audit2why        # explains each denial and the fix

# ===== Ubuntu equivalent: AppArmor =====
aa-status
aa-enforce /etc/apparmor.d/usr.sbin.nginx     # or aa-complain (package apparmor-utils)
apparmor_parser -r /etc/apparmor.d/usr.sbin.nginx
journalctl -k | grep 'apparmor="DENIED"'`,
    verify: String.raw`ls -Zd /srv/web
semanage port -l | grep -w http_port_t
getsebool httpd_can_network_connect
sestatus | grep -E 'Current mode|Mode from config'`,
    deepDive: "`semanage` and `audit2why` come from `policycoreutils-python-utils` on RHEL, and LFCS lets you install distro packages. The official instructions warn that \"installing services may require changing system security policies\" — this drill is exactly that."
  },
  {
    id: "lab-lfcs-13",
    cert: "LFCS",
    domain: "Storage",
    weight: "Medium Weight (Storage 20%)",
    timeTarget: "10 min",
    title: "autofs Indirect & Direct Maps + a Boot-Safe NFS Mount",
    scenario: "Mount `nfs-server:/srv/nfs/share` on demand at `/mnt/auto/data` with a 60 s timeout, mount `nfs-server:/srv/reports` read-only at `/opt/reports` with a direct map, and add a static NFS mount at `/mnt/nfs` that can never hang boot.",
    hint: "Indirect: `/mnt/auto /etc/auto.nfs --timeout=60` in `/etc/auto.master.d/*.autofs`. Direct: mount point `/-` with full paths in the map file. Static: `_netdev,nofail` in fstab.",
    solution: String.raw`apt install -y autofs nfs-common              # RHEL: dnf install -y autofs nfs-utils
grep -n 'auto.master.d' /etc/auto.master      # needs +dir:/etc/auto.master.d, else edit auto.master directly

echo '/mnt/auto  /etc/auto.nfs  --timeout=60'   > /etc/auto.master.d/nfs.autofs
echo 'data  -rw  nfs-server:/srv/nfs/share'     > /etc/auto.nfs
echo '/-  /etc/auto.direct'                     > /etc/auto.master.d/direct.autofs
echo '/opt/reports  -ro  nfs-server:/srv/reports' > /etc/auto.direct
systemctl enable --now autofs && systemctl reload autofs

mkdir -p /mnt/nfs
echo 'nfs-server:/srv/nfs/share  /mnt/nfs  nfs  defaults,_netdev,nofail  0 0' >> /etc/fstab
systemctl daemon-reload && mount -a`,
    verify: String.raw`ls /mnt/auto/data && findmnt /mnt/auto/data
ls /opt/reports
findmnt -t nfs,nfs4
automount -m | head -20`,
    deepDive: "A wildcard home map is `* -rw nfs-server:/home/&`. Never `mkdir` inside an autofs-managed directory. `nofail` keeps an unreachable server from dropping boot into emergency mode."
  },
  {
    id: "lab-lfcs-14",
    cert: "LFCS",
    domain: "Storage",
    weight: "Medium Weight (Storage 20%)",
    timeTarget: "10 min",
    title: "Partition, Label & Mount ext4 + a Swap Partition",
    scenario: "On `/dev/sdc` create a GPT table with a 2 GiB ext4 partition labelled DATA mounted at `/data` and a 1 GiB swap partition, both persistent by label. Lower the ext4 reserved blocks to 1%.",
    hint: "`parted -s /dev/sdc mklabel gpt mkpart ...`, `partprobe`, `mkfs.ext4 -L`, `mkswap -L`, `LABEL=` entries in fstab, `tune2fs -m 1`.",
    solution: String.raw`lsblk -f /dev/sdc
parted -s /dev/sdc mklabel gpt \
  mkpart data ext4 1MiB 2GiB \
  mkpart swap2 linux-swap 2GiB 3GiB
partprobe /dev/sdc && lsblk /dev/sdc
mkfs.ext4 -L DATA /dev/sdc1
mkswap -L SWAP2 /dev/sdc2
mkdir -p /data
echo 'LABEL=DATA   /data  ext4  defaults  0 2' >> /etc/fstab
echo 'LABEL=SWAP2  none   swap  defaults  0 0' >> /etc/fstab
systemctl daemon-reload && mount -a && swapon -a
tune2fs -m 1 /dev/sdc1`,
    verify: String.raw`findmnt /data
swapon --show
tune2fs -l /dev/sdc1 | grep -i 'reserved block count'
blkid /dev/sdc1 /dev/sdc2`,
    deepDive: "`fdisk`/`gdisk` work too; clear old signatures with `wipefs -a` before reuse. XFS equivalents are `xfs_admin -L` and `xfs_info`. For \"monitor storage performance\", read `%util` and `await` in `iostat -xz 1 3` (sysstat)."
  },
  {
    id: "lab-lfcs-15",
    cert: "LFCS",
    domain: "Operations Deployment",
    weight: "High Weight (Ops Deployment 25%)",
    timeTarget: "8 min",
    title: "Add a Signed Repository, Pin a Version & Validate Installed Packages",
    scenario: "Add a third-party repository with its signing key, install a specific package version, stop it from upgrading, and verify the installed files haven't been modified — on both Debian/Ubuntu and RHEL-family hosts.",
    hint: "Debian: keyring in `/etc/apt/keyrings` + `signed-by=`, `apt install pkg=<ver>`, `apt-mark hold`, `dpkg -V`. RHEL: a `.repo` file with `gpgcheck=1`, `dnf --showduplicates list`, `rpm -V`.",
    solution: String.raw`# ===== Debian/Ubuntu =====
install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://repo.example.com/key.gpg | gpg --dearmor -o /etc/apt/keyrings/example.gpg
echo 'deb [signed-by=/etc/apt/keyrings/example.gpg] https://repo.example.com/apt stable main' \
  > /etc/apt/sources.list.d/example.list
apt update && apt-cache policy nginx
apt install -y nginx=<version>
apt-mark hold nginx
dpkg -V nginx                       # no output means the files are intact
dpkg -S /usr/sbin/nginx

# ===== RHEL family =====
cat > /etc/yum.repos.d/example.repo <<'EOF'
[example]
name=Example
baseurl=https://repo.example.com/el9/
enabled=1
gpgcheck=1
gpgkey=https://repo.example.com/RPM-GPG-KEY-example
EOF
dnf repolist && dnf --showduplicates list nginx
dnf install -y nginx-<version>
rpm -V nginx && rpm -qf /usr/sbin/nginx
dnf provides '*/semanage'
dnf history && dnf history undo <id>`,
    verify: String.raw`apt-mark showhold      # or: dnf versionlock list (python3-dnf-plugin-versionlock)
apt-cache policy nginx | head -5`,
    deepDive: "Ubuntu 24.04 keeps its own sources in deb822 format at `/etc/apt/sources.list.d/ubuntu.sources`. `apt-file search <path>` finds the package that provides a file you don't have yet."
  },
  {
    id: "lab-lfcs-16",
    cert: "LFCS",
    domain: "Essential Commands",
    weight: "Medium Weight (Essential Commands 20%)",
    timeTarget: "10 min",
    title: "Performance Triage, Per-Service Constraints & a Persistent Journal",
    scenario: "Find the top CPU and memory consumers, lower a runaway process's priority, report the open-file limit and memory cap actually applied to nginx, find what listens on 8443, and make the journal persistent.",
    hint: "`ps --sort`, `renice`, `/proc/<pid>/limits`, `systemctl show -p LimitNOFILE -p MemoryMax`, `ss -tlnp 'sport = :8443'`, and a `journald.conf.d` drop-in with `Storage=persistent`.",
    solution: String.raw`ps -eo pid,user,ni,%cpu,%mem,stat,cmd --sort=-%cpu | head -5
ps -eo pid,user,%mem,rss,cmd --sort=-%mem | head -5
renice -n 10 -p <pid>; ionice -c3 -p <pid>
kill -TERM <pid>                    # exact PIDs only; never pkill broad patterns on the exam host

cat /proc/$(pgrep -o nginx)/limits | grep -i 'open files'
systemctl show nginx -p LimitNOFILE -p MemoryMax -p TasksMax -p User
ss -tlnp 'sport = :8443'
vmstat 1 5; mpstat -P ALL 1 3; free -h; uptime

mkdir -p /etc/systemd/journald.conf.d
printf '[Journal]\nStorage=persistent\n' > /etc/systemd/journald.conf.d/persist.conf
systemctl restart systemd-journald`,
    verify: String.raw`journalctl --disk-usage
journalctl --list-boots | tail -3
journalctl -b -1 -p err            # errors from the previous boot (after a reboot)`,
    deepDive: "\"Determine application and service specific constraints\" means the limits a process actually runs under: rlimits, cgroup caps, its user, ports and MAC policy. `/proc/<pid>/limits` and `systemctl show` are the ground truth; config files are only intent. Never touch the `certerminal` process."
  },
  {
    id: "lab-lfcs-17",
    cert: "LFCS",
    domain: "Users and Groups",
    weight: "Medium Weight (Users & Groups 10%)",
    timeTarget: "12 min",
    title: "LDAP User & Group Accounts via SSSD (with Home Directory Creation)",
    scenario: "Configure the host so users from `ldap://ldap.example.com` (base `dc=example,dc=com`, StartTLS, CA at `/etc/ssl/certs/ldap-ca.pem`) can log in, and create home directories on first login.",
    hint: "Minimal `/etc/sssd/sssd.conf` with `id_provider = ldap`, `chmod 600` (sssd refuses otherwise), `sss` in nsswitch, and mkhomedir via `pam-auth-update` (Ubuntu) or `authselect` (RHEL).",
    solution: String.raw`apt install -y sssd-ldap ldap-utils libnss-sss libpam-sss
#   RHEL: dnf install -y sssd sssd-ldap oddjob-mkhomedir openldap-clients
cat > /etc/sssd/sssd.conf <<'EOF'
[sssd]
services = nss, pam
domains = example

[domain/example]
id_provider = ldap
auth_provider = ldap
ldap_uri = ldap://ldap.example.com
ldap_search_base = dc=example,dc=com
ldap_id_use_start_tls = true
ldap_tls_cacert = /etc/ssl/certs/ldap-ca.pem
cache_credentials = true
EOF
chmod 600 /etc/sssd/sssd.conf             # sssd refuses to start otherwise
systemctl enable --now sssd
pam-auth-update --enable mkhomedir        # RHEL: authselect select sssd with-mkhomedir --force
grep -E '^(passwd|group):' /etc/nsswitch.conf    # must list sss`,
    verify: String.raw`ldapsearch -x -H ldap://ldap.example.com -b dc=example,dc=com '(uid=jdoe)'
getent passwd jdoe && id jdoe
su - jdoe -c pwd                         # home directory created`,
    deepDive: "`man sssd-ldap` and `man sssd.conf` contain complete examples and work offline in LFCS. Clear the cache after changes with `sss_cache -E`; logs live in /var/log/sssd/. On RHEL also run `systemctl enable --now oddjobd`."
  },
  {
    id: "lab-lfcs-18",
    cert: "LFCS",
    domain: "Operations Deployment",
    weight: "High Weight (Ops Deployment 25%)",
    timeTarget: "12 min",
    title: "libvirt VM Lifecycle & Containers That Survive a Reboot (Docker, Podman, Quadlet)",
    scenario: "Define VM `web1` (1 vCPU, 1 GiB, 8 GiB qcow2), start it at host boot, then raise it to 2 vCPUs and 2 GiB persistently. Run an nginx container on host port 8082 that comes back after a reboot, using Docker and using Podman.",
    hint: "`virt-install --import`, `virsh autostart`, `setvcpus/setmaxmem/setmem --config`. Docker: `--restart unless-stopped`. Podman: `podman-restart.service` or a Quadlet `.container` file in `/etc/containers/systemd/`.",
    solution: String.raw`# ===== libvirt =====
osinfo-query os | grep -i ubuntu         # valid --os-variant values
virt-install --name web1 --memory 1024 --vcpus 1 \
  --disk path=/var/lib/libvirt/images/web1.qcow2,size=8 \
  --import --os-variant generic --network network=default --noautoconsole
#   --import boots an existing image; to install from media use --cdrom/--location instead
virsh autostart web1
virsh setvcpus web1 2 --config --maximum && virsh setvcpus web1 2 --config
virsh setmaxmem web1 2G --config && virsh setmem web1 2G --config
virsh shutdown web1 && virsh start web1
virsh snapshot-create-as web1 before-change && virsh snapshot-list web1
virsh net-autostart default

# ===== Containers =====
# Docker: dockerd applies the restart policy at boot
docker run -d --name web --restart unless-stopped -p 8082:80 nginx:1.27

# Podman option 1: podman-restart.service restarts --restart=always containers at boot
podman run -d --name web --restart=always -p 8082:80 docker.io/library/nginx:1.27
systemctl enable --now podman-restart.service

# Podman option 2: a Quadlet unit (podman 4.4+)
cat > /etc/containers/systemd/web.container <<'EOF'
[Container]
Image=docker.io/library/nginx:1.27
PublishPort=8082:80
[Service]
Restart=always
[Install]
WantedBy=multi-user.target
EOF
systemctl daemon-reload && systemctl start web.service`,
    verify: String.raw`virsh list --all && virsh dominfo web1 | grep -E 'CPU|memory|Autostart'
docker inspect -f '{{.HostConfig.RestartPolicy.Name}}' web
systemctl is-enabled podman-restart.service
curl -sI http://127.0.0.1:8082 | head -1`,
    deepDive: "Quadlet units are generated, so you can't `systemctl enable` them — the `[Install]` section handles boot. In virsh, `--config` without `--live` only takes effect at the next VM start."
  },
  {
    id: "lab-lfcs-19",
    cert: "LFCS",
    domain: "Networking",
    weight: "High Weight (Networking 25%)",
    timeTarget: "10 min",
    title: "ufw Port Redirect (before.rules) + SSH Client Keys, Config & Tunnels",
    scenario: "On an Ubuntu host using ufw: keep the exam ports open, allow MySQL only from 10.0.0.0/24, redirect incoming TCP 8888 to local port 80 persistently, then set up key-based SSH with a client config entry and a local port forward.",
    hint: "ufw has no redirect command: add a `*nat` block with a PREROUTING REDIRECT above `*filter` in `/etc/ufw/before.rules`, allow port 80 (not 8888), then `ufw reload`. Client side: `ssh-keygen`, `ssh-copy-id`, `~/.ssh/config`, `ssh -L`.",
    solution: String.raw`# ===== Firewall =====
ufw allow 22/tcp; ufw allow 8080/tcp; ufw allow 4505:4506/tcp     # exam ports FIRST
ufw allow from 10.0.0.0/24 to any port 3306 proto tcp
ufw default deny incoming && ufw --force enable

# /etc/ufw/before.rules — add ABOVE the *filter section:
*nat
:PREROUTING ACCEPT [0:0]
-A PREROUTING -p tcp --dport 8888 -j REDIRECT --to-ports 80
COMMIT

ufw allow 80/tcp       # after REDIRECT, the INPUT chain sees port 80, not 8888
ufw reload && ufw status numbered

# ===== SSH client =====
ssh-keygen -t ed25519 -f ~/.ssh/id_ed25519 -N ''
ssh-copy-id -i ~/.ssh/id_ed25519.pub admin@app01
cat >> ~/.ssh/config <<'EOF'
Host app01
  HostName 10.0.0.21
  User admin
  IdentityFile ~/.ssh/id_ed25519
EOF
chmod 600 ~/.ssh/config
ssh -L 8443:db.internal:443 admin@app01      # local forward
ssh -J bastion admin@app01                   # through a jump host`,
    verify: String.raw`iptables -t nat -S PREROUTING | grep 8888
ufw status verbose | grep -E '8080|4505|3306'
ssh -G app01 | grep -E '^(hostname|user|identityfile)'
# from ANOTHER host: curl -sI http://<this-host>:8888`,
    deepDive: "Server-side restrictions (`AllowUsers`, `Match User`, `Port`) belong in a low-numbered drop-in such as `00-exam.conf`, because sshd keeps the first value it reads. Validate with `sshd -t`; on Ubuntu 24.04, a Port change also needs `systemctl daemon-reload && systemctl restart ssh.socket`."
  },
  {
    id: "lab-lfcs-20",
    cert: "LFCS",
    domain: "Essential Commands",
    weight: "Medium Weight (Essential Commands 20%)",
    timeTarget: "8 min",
    title: "Certificates Clients Actually Accept: SANs, Key Match, Conversions & CA Trust",
    scenario: "Create a key and CSR for `svc.local` with SANs, sign it with the local CA (`ca.crt`/`ca.key`), prove the key matches the cert, convert it to DER and PKCS#12, and trust the CA system-wide.",
    hint: "`openssl req -addext \"subjectAltName=...\"`, `openssl x509 -req ... -copy_extensions copyall`, compare public keys with `diff <(...) <(...)`, `update-ca-certificates` / `update-ca-trust`.",
    solution: String.raw`openssl req -new -newkey rsa:2048 -nodes -keyout svc.key -out svc.csr \
  -subj "/CN=svc.local" -addext "subjectAltName=DNS:svc.local,DNS:www.svc.local,IP:10.0.0.5"
openssl x509 -req -in svc.csr -CA ca.crt -CAkey ca.key -CAcreateserial -days 365 \
  -copy_extensions copyall -out svc.crt
chmod 600 svc.key

diff <(openssl x509 -in svc.crt -noout -pubkey) <(openssl pkey -in svc.key -pubout) && echo match
openssl x509 -in svc.crt -outform der -out svc.der
openssl pkcs12 -export -in svc.crt -inkey svc.key -certfile ca.crt -out svc.p12 -passout pass:changeit

cp ca.crt /usr/local/share/ca-certificates/exam-ca.crt && update-ca-certificates
#   RHEL: cp ca.crt /etc/pki/ca-trust/source/anchors/ && update-ca-trust`,
    verify: String.raw`openssl x509 -in svc.crt -noout -subject -issuer -dates -ext subjectAltName
openssl verify -CAfile ca.crt svc.crt`,
    deepDive: "curl, browsers and Go ignore the CN for hostname checks, so a cert without SANs passes `openssl verify` yet fails in real clients. Offline references: `man openssl-req` and `man openssl-x509` (OpenSSL 3 naming)."
  },
  {
    id: "lab-lfcs-21",
    cert: "LFCS",
    domain: "Essential Commands",
    weight: "Medium Weight (Essential Commands 20%)",
    timeTarget: "8 min",
    title: "Git Beyond Branch & Merge: Remotes, Conflicts, Revert & Tags",
    scenario: "Create a bare remote at `/srv/git/app.git`, push `/srv/config-repo` to it, resolve a merge conflict, undo a bad commit safely, and tag a release.",
    hint: "`git init --bare`, `git remote add` + `git push -u`, edit out the conflict markers then `git add` + `git commit`, `git revert` for shared history, `git tag -a`.",
    solution: String.raw`git init --bare /srv/git/app.git
cd /srv/config-repo && git remote add origin /srv/git/app.git && git push -u origin main
git pull --rebase
git stash && git stash pop
# conflict: edit the file, remove the <<<<<<< ======= >>>>>>> markers, then
git add app.conf && git commit
git revert <sha>              # safe undo on a shared branch
git reset --hard HEAD~1       # local-only history rewrite
git tag -a v1.0 -m "release" && git push origin v1.0`,
    verify: String.raw`git log --oneline --graph --all -n 15
git show --stat HEAD
git ls-remote origin`,
    deepDive: "`git revert` adds a new commit that undoes an old one, so it is safe on branches others have pulled; `git reset --hard` rewrites history and should stay local. `git log --oneline --graph --all` is the fastest way to see what a merge or rebase actually did."
  },

  // ==================== CKA HANDS-ON DRILLS (18) ====================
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

# Verify snapshot integrity (etcd v3.6+ removed 'etcdctl snapshot status/restore' — use etcdutl)
which etcdutl etcdctl
etcdutl snapshot status /opt/backup/etcd-snap.db -w table

# Restore to fresh directory (etcdutl works offline: no endpoint or certs)
etcdutl snapshot restore /opt/backup/etcd-snap.db \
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

mkdir -p /etc/containerd
containerd config default > /etc/containerd/config.toml
sed -i 's/SystemdCgroup = false/SystemdCgroup = true/' /etc/containerd/config.toml
grep -n SystemdCgroup /etc/containerd/config.toml   # VERIFY: sed silently no-ops if the line is absent
systemctl enable --now containerd && systemctl restart containerd
stat -fc %T /sys/fs/cgroup        # must print cgroup2fs (kubelet >= v1.35 refuses cgroup v1)

mkdir -p -m 755 /etc/apt/keyrings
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

  // ---------- CKA gap-filler drills (added from the Nov 2026 content review) ----------
  {
    id: "lab-cka-9",
    cert: "CKA",
    domain: "Storage",
    weight: "Medium Weight (Storage 10%)",
    timeTarget: "10 min",
    title: "Static & Dynamic Storage End to End (PV, PVC, Pod, Default StorageClass, Retain Reuse)",
    scenario: "In namespace `app`, bind a 500Mi claim to a 1Gi hostPath PV (reclaim policy Retain, class `manual`), mount it in Pod `writer` that writes a file, then create a WaitForFirstConsumer StorageClass `local-wffc` and make it the ONLY default. Finally, make a Released PV bindable again.",
    hint: "PV and PVC must agree on `storageClassName` and `accessModes`, and PV capacity must be >= the request. Unset the old default with the annotation set to \"false\". A Released PV keeps its `claimRef` — remove it to rebind.",
    solution: String.raw`cat <<'EOF' | kubectl apply -f -
apiVersion: v1
kind: PersistentVolume
metadata: { name: pv-data }
spec:
  capacity: { storage: 1Gi }
  accessModes: [ReadWriteOnce]
  persistentVolumeReclaimPolicy: Retain
  storageClassName: manual
  hostPath: { path: /mnt/data }
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata: { name: pvc-data, namespace: app }
spec:
  accessModes: [ReadWriteOnce]
  storageClassName: manual
  resources: { requests: { storage: 500Mi } }
---
apiVersion: v1
kind: Pod
metadata: { name: writer, namespace: app }
spec:
  containers:
  - name: c
    image: busybox:1.36
    command: ["sh", "-c", "echo hi > /data/out.txt; sleep 3600"]
    volumeMounts: [{ name: d, mountPath: /data }]
  volumes:
  - name: d
    persistentVolumeClaim: { claimName: pvc-data }
---
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: local-wffc
  annotations: { storageclass.kubernetes.io/is-default-class: "true" }
provisioner: kubernetes.io/no-provisioner
volumeBindingMode: WaitForFirstConsumer
reclaimPolicy: Retain
EOF

kubectl patch sc <old-default> -p '{"metadata":{"annotations":{"storageclass.kubernetes.io/is-default-class":"false"}}}'
# a Released Retain PV keeps its old claimRef; clear it to rebind
kubectl patch pv pv-data --type json -p '[{"op":"remove","path":"/spec/claimRef"}]'`,
    verify: String.raw`kubectl get pv,pvc -n app
kubectl exec -n app writer -- cat /data/out.txt
kubectl get sc            # exactly one (default)`,
    deepDive: "A claim against a WaitForFirstConsumer class stays Pending until a Pod uses it — expected, not a fault. With two defaults, Kubernetes silently picks the most recently created one, so keep exactly one. Expanding a claim needs `allowVolumeExpansion: true` and a provisioner that supports resizing."
  },
  {
    id: "lab-cka-10",
    cert: "CKA",
    domain: "Troubleshooting",
    weight: "Very High Weight (Troubleshooting 30%)",
    timeTarget: "12 min",
    title: "Broken Control Plane: kube-apiserver Manifest & a Dead kube-scheduler",
    scenario: "`kubectl` times out after someone edited `/etc/kubernetes/manifests/kube-apiserver.yaml`. Bring the API back. Then fix a kube-scheduler that is down (new Pods stay Pending with no scheduler events).",
    hint: "YAML syntax errors show up only in `journalctl -u kubelet` (no container is created); bad flags show up in `crictl logs` of the exiting container. Check `--etcd-servers` uses port 2379, and that every referenced file is both present and mounted.",
    solution: String.raw`crictl ps -a | grep -E 'kube-apiserver|etcd'
journalctl -u kubelet --since "10 min ago" --no-pager | grep -iE 'apiserver|error' | tail
#   YAML syntax error -> kubelet can't parse the manifest: no container, error only in the kubelet journal
#   bad flag or value -> the container starts and exits: read its log
crictl logs $(crictl ps -a --name kube-apiserver -q | head -1) 2>&1 | tail -20
ls /var/log/pods/ | grep apiserver           # these logs survive container restarts

grep -nE 'etcd-servers|client-ca|tls-cert|service-cluster-ip|advertise' /etc/kubernetes/manifests/kube-apiserver.yaml
#   --etcd-servers must be https://127.0.0.1:2379 (2380 is the peer port)
#   every referenced file must exist on the host AND be mounted (volumes + volumeMounts)

kubectl -n kube-system get pods -l tier=control-plane -o wide
kubectl -n kube-system logs kube-scheduler-$(hostname)
grep -nE 'kubeconfig|image:|- kube-' /etc/kubernetes/manifests/kube-scheduler.yaml`,
    verify: String.raw`kubectl get --raw='/readyz?verbose' | tail -3
kubectl get pods -n kube-system
kubectl run sched-test --image=nginx:1.27 && kubectl get pod sched-test -o wide`,
    deepDive: "kubelet picks up manifest edits within about 20 s; if it doesn't, move the file out of manifests/ and back. kubelet tries to run EVERY file in that directory, so a backup left there starts a second, conflicting Pod — keep backups in /root."
  },
  {
    id: "lab-cka-11",
    cert: "CKA",
    domain: "Troubleshooting",
    weight: "Very High Weight (Troubleshooting 30%)",
    timeTarget: "8 min",
    title: "A Service That Answers Nothing: Selector, targetPort, Readiness or DNS?",
    scenario: "`web-svc` in namespace `web` times out or refuses connections. Find out whether the selector, the targetPort, readiness or DNS is wrong, and fix the right object.",
    hint: "Start from the EndpointSlice: no ready endpoints means a selector or readiness problem. Ready endpoints but \"connection refused\" means targetPort doesn't match the container's listening port.",
    solution: String.raw`kubectl get svc web-svc -n web -o wide
kubectl get endpointslices -n web -l kubernetes.io/service-name=web-svc -o yaml | grep -E 'ip:|ready:|port:'
kubectl get pods -n web --show-labels -o wide
kubectl get svc web-svc -n web -o jsonpath='{.spec.selector}{"\n"}{.spec.ports}{"\n"}'
kubectl get pod <pod> -n web -o jsonpath='{.spec.containers[*].ports}{"\n"}'
kubectl describe pod <pod> -n web | grep -A4 -E 'Readiness|Events'
kubectl run t -n web --rm -it --image=busybox:1.36 --restart=Never -- wget -qO- -T3 http://web-svc:80
kubectl edit svc web-svc -n web       # or patch the selector / targetPort`,
    verify: String.raw`kubectl get endpointslices -n web -l kubernetes.io/service-name=web-svc
kubectl run t -n web --rm -it --image=busybox:1.36 --restart=Never -- wget -qO- -T3 http://web-svc:80`,
    deepDive: "Read the symptom first: a timeout means no ready endpoints, a NetworkPolicy, or the CNI; connection refused means traffic reached a Pod but nothing listens on targetPort; NXDOMAIN means DNS. The Endpoints API is deprecated since v1.33, so use EndpointSlices."
  },
  {
    id: "lab-cka-12",
    cert: "CKA",
    domain: "Workloads & Scheduling",
    weight: "Medium Weight (Workloads 15%)",
    timeTarget: "10 min",
    title: "Placement Rules: Affinity, Anti-Affinity, Tolerations, PriorityClass, PDB & a Static Pod",
    scenario: "Run Deployment `web` (namespace `prod`, 3 replicas) with one replica per node, only on nodes labelled `disk=ssd`, tolerating `dedicated=web:NoSchedule`, using PriorityClass `critical-app`, protected by a PDB with minAvailable 2. Also create static Pod `static-web` on node01.",
    hint: "nodeAffinity (required) for `disk=ssd`, podAntiAffinity with `topologyKey: kubernetes.io/hostname`, a matching toleration, `priorityClassName`, `kubectl create pdb`, and a manifest in the kubelet's `staticPodPath` on node01.",
    solution: String.raw`# Pod template fragment (kubectl edit deploy web -n prod)
spec:
  template:
    spec:
      priorityClassName: critical-app
      tolerations:
      - { key: dedicated, operator: Equal, value: web, effect: NoSchedule }
      affinity:
        nodeAffinity:
          requiredDuringSchedulingIgnoredDuringExecution:
            nodeSelectorTerms:
            - matchExpressions:
              - { key: disk, operator: In, values: [ssd] }
        podAntiAffinity:
          requiredDuringSchedulingIgnoredDuringExecution:
          - labelSelector: { matchLabels: { app: web } }
            topologyKey: kubernetes.io/hostname

kubectl create pdb web-pdb -n prod --selector=app=web --min-available=2

# on node01 (ssh there from base, per the task's instructions)
grep staticPodPath /var/lib/kubelet/config.yaml
cat > /etc/kubernetes/manifests/static-web.yaml <<'EOF'
apiVersion: v1
kind: Pod
metadata: { name: static-web }
spec:
  containers:
  - { name: web, image: nginx:1.27 }
EOF`,
    verify: String.raw`kubectl get pods -n prod -l app=web -o wide
kubectl get pdb -n prod
kubectl get pod static-web-node01 -o wide       # mirror Pod name = <name>-<node>`,
    deepDive: "With REQUIRED anti-affinity, a third replica stays Pending if only two nodes match — read whether the task wants `required` or `preferred`. `nodeName` skips the scheduler entirely; avoid it unless asked."
  },
  {
    id: "lab-cka-13",
    cert: "CKA",
    domain: "Services & Networking",
    weight: "High Weight (Networking 20%)",
    timeTarget: "12 min",
    title: "TLS Ingress with a Prefix Path + Gateway API HTTP→HTTPS Redirect",
    scenario: "Create a TLS Ingress `web` (namespace `web`, class `nginx`, host `web.example.com`, prefix `/app` → `web-svc:80`, Secret `web-tls`). Then, for Gateway `shop-gw` in `shop` (listeners `http` and `https`), redirect all HTTP to HTTPS with a 301 and attach the app route only to the HTTPS listener.",
    hint: "In `kubectl create ingress`, a trailing `*` on the path makes it `pathType: Prefix`. In Gateway API, use `parentRefs[].sectionName` to pick a listener and a `RequestRedirect` filter with `scheme: https`.",
    solution: String.raw`# ===== Ingress (imperative, prefix path) =====
kubectl create ingress web -n web --class=nginx \
  --rule="web.example.com/app*=web-svc:80,tls=web-tls" --dry-run=client -o yaml > ing.yaml
grep -B1 -A1 pathType ing.yaml         # expect Prefix
kubectl apply -f ing.yaml

# ===== Gateway API =====
cat <<'EOF' | kubectl apply -f -
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata: { name: http-to-https, namespace: shop }
spec:
  parentRefs:
  - { name: shop-gw, sectionName: http }
  hostnames: ["shop.example.com"]
  rules:
  - filters:
    - type: RequestRedirect
      requestRedirect: { scheme: https, statusCode: 301 }
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata: { name: shop-route, namespace: shop }
spec:
  parentRefs:
  - { name: shop-gw, sectionName: https }
  hostnames: ["shop.example.com"]
  rules:
  - matches: [{ path: { type: PathPrefix, value: / } }]
    backendRefs: [{ name: shop-svc, port: 80 }]
EOF`,
    verify: String.raw`kubectl get ing web -n web -o jsonpath='{.spec.rules[0].http.paths[0].pathType}{"\n"}'
kubectl get gateway,httproute -n shop
kubectl describe httproute -n shop | grep -E 'Accepted|ResolvedRefs'
curl -sI --resolve shop.example.com:80:<GW_IP> http://shop.example.com/ | grep -i '^location'`,
    deepDive: "Migration map from Ingress to Gateway API: ingressClassName → gatewayClassName; tls.secretName → listener certificateRefs; host → hostnames; Prefix/Exact → PathPrefix/Exact; rewrite annotations → URLRewrite filter. Outside the exam, `ingress2gateway` (kubernetes-sigs) converts existing objects — useful now that ingress-nginx is retired."
  },
  {
    id: "lab-cka-14",
    cert: "CKA",
    domain: "Workloads & Scheduling",
    weight: "Medium Weight (Workloads 15%)",
    timeTarget: "10 min",
    title: "Native Sidecar, ConfigMap/Secret Injection & a Broken Rollout Rolled Back",
    scenario: "Add a log-shipping native sidecar to Deployment `web` (namespace `prod`), inject ConfigMap `web-cfg` as env vars and as files under `/etc/web`, mount Secret `db-cred` read-only at `/etc/creds`, then break a rollout and roll it back.",
    hint: "A native sidecar is an `initContainers` entry with `restartPolicy: Always`. Use `envFrom.configMapRef`, `configMap`/`secret` volumes with `defaultMode: 0400`, the `kubernetes.io/change-cause` annotation, and `kubectl rollout undo`.",
    solution: String.raw`# Pod template fragment (kubectl edit deploy web -n prod)
spec:
  template:
    spec:
      volumes:
      - { name: logs, emptyDir: {} }
      - { name: cfg, configMap: { name: web-cfg } }
      - { name: creds, secret: { secretName: db-cred, defaultMode: 0400 } }
      initContainers:
      - name: log-shipper            # native sidecar: starts first, runs for the Pod's lifetime
        image: busybox:1.36
        restartPolicy: Always
        command: ["sh", "-c", "tail -F /var/log/app/app.log"]
        volumeMounts: [{ name: logs, mountPath: /var/log/app }]
      containers:
      - name: web
        image: nginx:1.27
        envFrom: [{ configMapRef: { name: web-cfg } }]
        volumeMounts:
        - { name: logs, mountPath: /var/log/app }
        - { name: cfg, mountPath: /etc/web, readOnly: true }
        - { name: creds, mountPath: /etc/creds, readOnly: true }

kubectl annotate deploy web -n prod kubernetes.io/change-cause="add log sidecar" --overwrite
kubectl rollout status deploy web -n prod
kubectl set image deploy/web -n prod web=nginx:does-not-exist
kubectl rollout history deploy web -n prod
kubectl rollout undo deploy web -n prod          # or --to-revision=<n>`,
    verify: String.raw`kubectl get pods -n prod -l app=web               # READY 2/2
kubectl logs deploy/web -n prod -c log-shipper --tail=3
kubectl get deploy web -n prod -o jsonpath='{.spec.template.spec.containers[0].image}{"\n"}'`,
    deepDive: "Native sidecars (GA since v1.33) start before the app containers and don't keep a Job from completing. ConfigMaps mounted with subPath, and env vars, don't update live; whole-directory mounts do."
  },
  {
    id: "lab-cka-15",
    cert: "CKA",
    domain: "Cluster Architecture",
    weight: "High Weight (Cluster Architecture 25%)",
    timeTarget: "10 min",
    title: "Operators & CRDs + Precise Helm Control (Exact Version, No CRDs, Template, Rollback)",
    scenario: "Save cert-manager's CRD names to `/root/cm-crds.txt` and the field docs for `Certificate.spec.subject` to `/root/subject.txt`. Then render an exact Argo CD chart version without its CRDs to `/root/argocd.yaml`, install it in `argocd`, upgrade one value, and roll back.",
    hint: "`kubectl get crd -o name | grep`, `kubectl explain <kind>.<field>`. For Helm: `helm search repo --versions`, `helm show values` to find how the chart ships CRDs, `--version`, `--reuse-values`, `helm rollback`.",
    solution: String.raw`kubectl get crd -o name | grep cert-manager.io > /root/cm-crds.txt
kubectl explain certificate.spec.subject > /root/subject.txt
kubectl api-resources --api-group=cert-manager.io

helm repo add argo https://argoproj.github.io/argo-helm && helm repo update
helm search repo argo/argo-cd --versions | head -5
helm show values argo/argo-cd --version <ver> | grep -n -A3 '^crds:'
helm template argocd argo/argo-cd --version <ver> -n argocd --set crds.install=false > /root/argocd.yaml
helm install argocd argo/argo-cd --version <ver> -n argocd --create-namespace --set crds.install=false
helm upgrade argocd argo/argo-cd -n argocd --version <ver> --reuse-values --set server.replicas=2
helm history argocd -n argocd && helm rollback argocd 1 -n argocd`,
    verify: String.raw`helm list -n argocd && helm get values argocd -n argocd
grep -c 'kind: CustomResourceDefinition' /root/argocd.yaml     # 0`,
    deepDive: "Charts ship CRDs either in a crds/ folder (skipped with `--skip-crds`, and left out of `helm template` unless you pass `--include-crds`) or as templates behind a value such as `crds.install` — `helm show values` tells you which. Run `helm version` first: Helm 4 renamed `--atomic` → `--rollback-on-failure` and `--force` → `--force-replace`."
  },
  {
    id: "lab-cka-16",
    cert: "CKA",
    domain: "Cluster Architecture",
    weight: "High Weight (Cluster Architecture 25%)",
    timeTarget: "10 min",
    title: "Cluster Lifecycle: HA Control-Plane Join, Certificate Renewal, Node Removal & Contexts",
    scenario: "Produce the command to join a second control-plane node, renew all kubeadm certificates, cleanly remove worker `node02`, and export a minimal kubeconfig for the current context to `/root/ctx.kubeconfig`.",
    hint: "`kubeadm init phase upload-certs --upload-certs` prints the certificate key; append `--control-plane --certificate-key <key>` to the join command. After `kubeadm certs renew all`, restart the static Pods.",
    solution: String.raw`kubeadm init phase upload-certs --upload-certs     # prints a certificate key (the Secret expires after 2 h)
kubeadm token create --print-join-command          # append: --control-plane --certificate-key <key>

kubeadm certs check-expiration
kubeadm certs renew all
#   then restart the static Pods: move the manifests out, wait ~20 s, move them back

kubectl drain node02 --ignore-daemonsets --delete-emptydir-data && kubectl delete node node02
#   on node02 itself: kubeadm reset -f

kubectl config get-contexts && kubectl config use-context <ctx>
kubectl config view --minify --raw > /root/ctx.kubeconfig`,
    verify: String.raw`kubeadm certs check-expiration | head -5
kubectl get nodes
KUBECONFIG=/root/ctx.kubeconfig kubectl get ns`,
    deepDive: "If a task asks for a CNI that enforces NetworkPolicy, Flannel alone doesn't — choose Calico or Cilium and install exactly the manifest or chart the task points to. `kubeadm upgrade apply` also renews certificates."
  },
  {
    id: "lab-cka-17",
    cert: "CKA",
    domain: "Troubleshooting",
    weight: "Very High Weight (Troubleshooting 30%)",
    timeTarget: "8 min",
    title: "Container Output Streams & Resource Usage (Logs to Files, Top Consumers, Node-Level Logs)",
    scenario: "Save the last hour of logs from every container of Deployment `api` (namespace `prod`) to `/root/api.log`, write the namespace/name of the Pod with the highest CPU cluster-wide to `/root/top-cpu.txt`, and read logs for a container whose Pod object is already gone.",
    hint: "`kubectl logs deploy/<name>` reads ONE Pod — use `-l <selector> --all-containers --prefix` for every replica. `kubectl top pods -A --sort-by=cpu --no-headers`. Node level: `crictl logs` and /var/log/pods/.",
    solution: String.raw`kubectl logs deploy/api -n prod --all-containers --since=1h > /root/api.log    # ONE pod of the deployment
kubectl logs -l app=api -n prod --all-containers --prefix --tail=50           # every replica
kubectl logs api-0 -n prod -c sidecar --previous
kubectl events -n prod --for pod/api-0
kubectl get events -n prod --field-selector type=Warning --sort-by=.lastTimestamp
kubectl top pods -A --sort-by=cpu --no-headers | head -1 | awk '{print $1"/"$2}' > /root/top-cpu.txt
kubectl top pods -n prod --containers

# node level
crictl ps -a --name api && crictl logs <cid>
ls /var/log/pods/ | grep api`,
    verify: String.raw`wc -l /root/api.log && cat /root/top-cpu.txt`,
    deepDive: "Write exactly the format the task asks for (name only vs namespace/name, one per line). If metrics are missing, check `kubectl get apiservice v1beta1.metrics.k8s.io` before blaming the Pods."
  },
  {
    id: "lab-cka-18",
    cert: "CKA",
    domain: "Troubleshooting",
    weight: "Very High Weight (Troubleshooting 30%)",
    timeTarget: "8 min",
    title: "Node Prep Sanity Checks for v1.35+ (cgroup v2, containerd 2.x, CRI Plugin, CNI)",
    scenario: "A freshly prepared node won't go Ready. Check the things that changed in recent Kubernetes releases before reading anything else, then fix what you find.",
    hint: "cgroup v1 is refused by default since v1.35, v1.36+ needs containerd 2.x, a `sed` on config.toml can silently miss, and some containerd packages ship with the `cri` plugin disabled.",
    solution: String.raw`stat -fc %T /sys/fs/cgroup                       # must print cgroup2fs; kubelet >= v1.35 refuses cgroup v1 by default
containerd --version                             # Kubernetes v1.36+ needs containerd 2.x
grep -n SystemdCgroup /etc/containerd/config.toml   # confirm the sed actually changed a line
grep -n disabled_plugins /etc/containerd/config.toml # "cri" must NOT be listed
crictl info | grep -i -A2 cgroup
sysctl net.ipv4.ip_forward && swapon --show
journalctl -u kubelet -n 30 --no-pager | grep -iE 'cgroup|runtime|swap|cni'
ls /etc/cni/net.d/ /opt/cni/bin/
# fix, then: systemctl restart containerd kubelet`,
    verify: String.raw`systemctl is-active containerd kubelet
kubectl get node <node> -o wide`,
    deepDive: "On containerd 2.x the runc options live under [plugins.'io.containerd.cri.v1.runtime'.containerd.runtimes.runc.options]; older guides show the 1.x grpc.v1.cri path, and a sed written for one layout silently misses the other."
  },

  // ==================== CKS HANDS-ON DRILLS (18) ====================
  {
    id: "lab-cks-1",
    cert: "CKS",
    domain: "Minimize Microservice Vulnerabilities",
    weight: "High Weight (Microservices 20%)",
    timeTarget: "12 min",
    title: "Encrypt Secrets at Rest in etcd (`secretbox`) & Prove Ciphertext",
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

# Part B: fail-closed AdmissionConfiguration (the file usually exists — flip defaultAllow)
cp /etc/kubernetes/manifests/kube-apiserver.yaml /root/kube-apiserver-ipw.bak
sed -i 's/"defaultAllow": *true/"defaultAllow": false/' /etc/kubernetes/epconfig/admission_config.json
grep -n defaultAllow /etc/kubernetes/epconfig/admission_config.json
# Expected structure:
# { "apiVersion": "apiserver.config.k8s.io/v1", "kind": "AdmissionConfiguration",
#   "plugins": [{ "name": "ImagePolicyWebhook", "configuration": { "imagePolicy": {
#       "kubeConfigFile": "/etc/kubernetes/epconfig/kubeconfig",
#       "allowTTL": 50, "denyTTL": 50, "retryBackoff": 500, "defaultAllow": false } } }] }
# The webhook kubeconfig's clusters[].cluster.server must be the HTTPS backend, and any
# certificate paths it references must also sit inside the mounted directory.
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

# 1b. Fix the kubelet FAILs in /var/lib/kubelet/config.yaml (on every node), then restart kubelet:
#   readOnlyPort: 0
#   authentication:
#     anonymous:
#       enabled: false
#     webhook:
#       enabled: true
#   authorization:
#     mode: Webhook
systemctl daemon-reload && systemctl restart kubelet
# (Leave kube-apiserver --anonymous-auth alone unless asked: its /livez probes depend on it.)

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
EOF
kubectl rollout restart deploy -n payments     # existing Pods only get Istio sidecars after a restart

# 3. HTTPS Ingress (the TLS Secret must live in the Ingress's namespace)
kubectl create secret tls pay-tls -n payments --cert=pay.crt --key=pay.key
kubectl create ingress pay -n payments --class=nginx \
  --rule="pay.example.com/*=pay-svc:80,tls=pay-tls"`,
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
    hint: "In `CiliumNetworkPolicy`, `port:` must be a string (`\"8080\"`). In CEL, use `object.spec.containers.all(c, c.image.startsWith('registry.internal/'))` — and cover `initContainers` too (guarded with `!has(object.spec.initContainers) || ...`) or they bypass the rule. Use `kubectl create token`.",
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
  - expression: >
      object.spec.containers.all(c, c.image.startsWith('registry.internal/')) &&
      (!has(object.spec.initContainers) ||
        object.spec.initContainers.all(c, c.image.startsWith('registry.internal/')))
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
  },

  // ---------- CKS gap-filler drills (added from the Nov 2026 content review) ----------
  {
    id: "lab-cks-8",
    cert: "CKS",
    domain: "Cluster Hardening",
    weight: "High Weight (Cluster Hardening 15%)",
    timeTarget: "10 min",
    title: "Minimize RBAC & ServiceAccount Exposure (Dangerous Verbs, Automount, Projected Tokens)",
    scenario: "Find bindings that grant cluster-admin or anonymous access, reduce ServiceAccount `prod:app-sa` to reading ConfigMaps only, stop it mounting a token, and give one Pod a short-lived, audience-bound token instead.",
    hint: "`kubectl get clusterrolebindings -o custom-columns=...` plus `grep`, `kubectl auth can-i --list --as=system:serviceaccount:prod:app-sa`, a narrow Role + RoleBinding, `automountServiceAccountToken: false`, and a `projected` `serviceAccountToken` volume.",
    solution: String.raw`kubectl get clusterrolebindings -o custom-columns='NAME:.metadata.name,ROLE:.roleRef.name,SUBJECTS:.subjects[*].name' \
  | grep -E 'cluster-admin|system:anonymous|system:unauthenticated'
kubectl auth can-i --list -n prod --as=system:serviceaccount:prod:app-sa
kubectl get roles,clusterroles -A -o yaml | grep -nE "'\*'|escalate|bind|impersonate|nodes/proxy|pods/exec"

kubectl create role cm-read -n prod --verb=get,list --resource=configmaps
kubectl create rolebinding cm-read -n prod --role=cm-read --serviceaccount=prod:app-sa
kubectl delete rolebinding <broad-binding> -n prod
kubectl patch sa app-sa -n prod -p '{"automountServiceAccountToken": false}'
kubectl get secrets -A --field-selector type=kubernetes.io/service-account-token   # legacy long-lived tokens

# Projected, short-lived token for one Pod
spec:
  serviceAccountName: app-sa
  automountServiceAccountToken: false
  containers:
  - name: app
    image: nginx:1.27
    volumeMounts: [{ name: tok, mountPath: /var/run/secrets/tokens, readOnly: true }]
  volumes:
  - name: tok
    projected:
      sources:
      - serviceAccountToken: { path: api-token, audience: vault, expirationSeconds: 3600 }`,
    verify: String.raw`kubectl auth can-i get secrets -n prod --as=system:serviceaccount:prod:app-sa     # no
kubectl auth can-i list configmaps -n prod --as=system:serviceaccount:prod:app-sa # yes`,
    deepDive: "`escalate` and `bind` let a subject grant permissions it doesn't hold; `impersonate` lets it act as anyone; `nodes/proxy` reaches the kubelet API (and through it, exec into every Pod on the node). `create` on pods in a namespace effectively grants every Secret and token that namespace can mount."
  },
  {
    id: "lab-cks-9",
    cert: "CKS",
    domain: "System Hardening",
    weight: "Medium Weight (System Hardening 10%)",
    timeTarget: "8 min",
    title: "Seccomp Localhost Profile — Block mkdir & Prove the Filter Is Active",
    scenario: "Block `mkdir` for Pod `no-mkdir` (namespace `secure`) with a Localhost seccomp profile, prove the filter is active, and make RuntimeDefault the default for every Pod on the node.",
    hint: "Profiles live under `/var/lib/kubelet/seccomp/` on EVERY node the Pod may run on; `localhostProfile` is relative to that directory. `grep Seccomp /proc/1/status` inside the container shows 2 when a filter is loaded.",
    solution: String.raw`# On every node the Pod may run on
mkdir -p /var/lib/kubelet/seccomp/profiles
cat > /var/lib/kubelet/seccomp/profiles/deny-mkdir.json <<'EOF'
{
  "defaultAction": "SCMP_ACT_ALLOW",
  "syscalls": [
    { "names": ["mkdir", "mkdirat"], "action": "SCMP_ACT_ERRNO" }
  ]
}
EOF

cat <<'EOF' | kubectl apply -f -
apiVersion: v1
kind: Pod
metadata: { name: no-mkdir, namespace: secure }
spec:
  securityContext:
    seccompProfile: { type: Localhost, localhostProfile: profiles/deny-mkdir.json }
  containers:
  - { name: c, image: busybox:1.36, command: ["sleep", "3600"] }
EOF

# Node-wide default: add 'seccompDefault: true' to /var/lib/kubelet/config.yaml, then
systemctl restart kubelet`,
    verify: String.raw`kubectl exec -n secure no-mkdir -- mkdir /tmp/x                 # Operation not permitted
kubectl exec -n secure no-mkdir -- grep Seccomp /proc/1/status  # Seccomp: 2 (filter mode)`,
    deepDive: "A profile with \"defaultAction\": \"SCMP_ACT_LOG\" records the syscalls a workload makes to the kernel/audit log — that is how you build a tight allow-list profile in practice. `seccompDefault: true` gives RuntimeDefault to every Pod that doesn't specify a profile."
  },
  {
    id: "lab-cks-10",
    cert: "CKS",
    domain: "Minimize Microservice Vulnerabilities",
    weight: "High Weight (Microservices 20%)",
    timeTarget: "10 min",
    title: "Sandbox an Untrusted Workload with gVisor (containerd Handler + RuntimeClass)",
    scenario: "Register the `runsc` handler with containerd, create RuntimeClass `gvisor`, run Pod `sandboxed` (namespace `untrusted`) with it, and prove it isn't running on the host kernel.",
    hint: "Add a `runtimes.runsc` section with `runtime_type = 'io.containerd.runsc.v1'` to `/etc/containerd/config.toml` (the path differs between containerd 1.7 and 2.x), restart containerd, then `handler: runsc` in the RuntimeClass.",
    solution: String.raw`# /etc/containerd/config.toml — containerd 2.x:
[plugins.'io.containerd.cri.v1.runtime'.containerd.runtimes.runsc]
  runtime_type = 'io.containerd.runsc.v1'
# containerd 1.7:
# [plugins."io.containerd.grpc.v1.cri".containerd.runtimes.runsc]
#   runtime_type = "io.containerd.runsc.v1"

systemctl restart containerd
cat <<'EOF' | kubectl apply -f -
apiVersion: node.k8s.io/v1
kind: RuntimeClass
metadata: { name: gvisor }
handler: runsc
---
apiVersion: v1
kind: Pod
metadata: { name: sandboxed, namespace: untrusted }
spec:
  runtimeClassName: gvisor
  containers:
  - { name: c, image: nginx:1.27 }
EOF`,
    verify: String.raw`kubectl exec -n untrusted sandboxed -- dmesg | head -3      # gVisor boot messages
kubectl exec -n untrusted sandboxed -- uname -r             # differs from the host's uname -r`,
    deepDive: "If the handler isn't registered on the chosen node, the Pod sticks in ContainerCreating with a \"no runtime for runsc\" event. RuntimeClass `scheduling.nodeSelector` keeps such Pods on nodes that have the handler."
  },
  {
    id: "lab-cks-11",
    cert: "CKS",
    domain: "Supply Chain Security",
    weight: "High Weight (Supply Chain 20%)",
    timeTarget: "10 min",
    title: "Static Analysis with Kubesec, KubeLinter & trivy config — Then Fix the Findings",
    scenario: "Scan `deploy.yaml` and `Dockerfile`, fix the findings, and rescan until the scores improve. The curriculum names Kubesec and KubeLinter explicitly, and neither has docs on the allowed list.",
    hint: "`kubesec scan`, `kube-linter lint` (`kube-linter checks list` shows what it tests), `trivy config`. Typical fixes: drop privileged/host* settings, add a hardened securityContext and resource limits, pin the base image by digest, use a numeric non-root USER.",
    solution: String.raw`kubesec scan deploy.yaml | grep -E '"score"|"selector"|"reason"' | head -20
kube-linter lint deploy.yaml
kube-linter checks list | head
trivy config deploy.yaml
trivy config Dockerfile

# Typical manifest fixes: remove privileged / hostPID / hostNetwork / hostPath, then add
securityContext:
  runAsNonRoot: true
  allowPrivilegeEscalation: false
  readOnlyRootFilesystem: true
  capabilities: { drop: ["ALL"] }
resources: { limits: { cpu: 500m, memory: 256Mi } }

# Typical Dockerfile fixes: FROM pinned by @sha256 digest, multi-stage build, numeric USER,
# no secrets in ENV/ARG, COPY only what is needed, no package manager in the final stage`,
    verify: String.raw`kubesec scan deploy.yaml | grep '"score"'       # higher than before
kube-linter lint deploy.yaml && echo clean`,
    deepDive: "Know each tool's `--help` cold, since you can't browse their docs during the exam. Kubesec scores what you ADD (positive points) and flags critical items; KubeLinter fails on individual checks you can list and exclude."
  },
  {
    id: "lab-cks-12",
    cert: "CKS",
    domain: "Supply Chain Security",
    weight: "High Weight (Supply Chain 20%)",
    timeTarget: "8 min",
    title: "Sign & Verify an Image by Digest with cosign",
    scenario: "Sign `registry.local:5000/app:1.0` by digest with a cosign key pair and verify the signature.",
    hint: "Resolve the tag to a digest first (`docker inspect` RepoDigests, `crane digest`, or `skopeo inspect`), then `cosign generate-key-pair`, `cosign sign --key`, `cosign verify --key`.",
    solution: String.raw`IMG=registry.local:5000/app
DIGEST=$(docker inspect --format '{{index .RepoDigests 0}}' $IMG:1.0 | cut -d@ -f2)
#   or: crane digest $IMG:1.0  /  skopeo inspect docker://$IMG:1.0 | grep Digest
cosign generate-key-pair                          # writes cosign.key and cosign.pub
cosign sign --key cosign.key $IMG@$DIGEST
cosign verify --key cosign.pub $IMG@$DIGEST`,
    verify: String.raw`cosign verify --key cosign.pub $IMG@$DIGEST | head -c 300; echo`,
    deepDive: "On a private or air-gapped registry, cosign v2 needs `--tlog-upload=false` when signing and `--insecure-ignore-tlog=true` when verifying (check `cosign sign --help` for your version). To ENFORCE signatures at admission, use an ImagePolicyWebhook backend or a policy engine (Kyverno verifyImages, Sigstore policy-controller) — CEL in a ValidatingAdmissionPolicy can't verify signatures."
  },
  {
    id: "lab-cks-13",
    cert: "CKS",
    domain: "Monitoring, Logging & Runtime",
    weight: "High Weight (Monitoring & Runtime 20%)",
    timeTarget: "10 min",
    title: "Find & Stop the Malicious Container (Port → PID → Container → Pod → Owner)",
    scenario: "Something listens on TCP 6666 on a worker and has read `/etc/shadow`. Identify the Pod, stop it through its owner, and list the Pods in namespace `team` that aren't immutable.",
    hint: "`ss -tlnp` gives the PID; `/proc/<pid>/cgroup` contains the container ID; `crictl inspect` shows the `io.kubernetes.pod.name`/`namespace` labels. A Pod owned by a ReplicaSet comes back if you just delete it.",
    solution: String.raw`ss -tlnp | grep 6666                                  # -> pid=<pid>
cat /proc/<pid>/cgroup                                # ...cri-containerd-<container-id>.scope
crictl ps --id <first-12-chars-of-id>
crictl inspect <cid> | grep -E '"io.kubernetes.pod.(name|namespace)"'
ls -l /proc/<pid>/exe; tr '\0' ' ' < /proc/<pid>/cmdline; echo
journalctl -u falco-modern-bpf --since "30 min ago" | grep -i shadow

kubectl -n <ns> get pod <pod> -o jsonpath='{.metadata.ownerReferences[0].kind}/{.metadata.ownerReferences[0].name}{"\n"}'
#   usually a ReplicaSet; its owner is the Deployment
kubectl -n <ns> scale deploy <owner> --replicas=0     # a bare Pod: kubectl delete pod

kubectl get pods -n team -o custom-columns='POD:.metadata.name,PRIV:.spec.containers[*].securityContext.privileged,RO_ROOT:.spec.containers[*].securityContext.readOnlyRootFilesystem'`,
    verify: String.raw`ss -tlnp | grep 6666 || echo "listener gone"
kubectl get pods -n <ns>`,
    deepDive: "If the task asks you to keep evidence, isolate the Pod with a deny-all NetworkPolicy on its labels before deleting anything — that preserves its processes and memory for forensics."
  },
  {
    id: "lab-cks-14",
    cert: "CKS",
    domain: "Monitoring, Logging & Runtime",
    weight: "High Weight (Monitoring & Runtime 20%)",
    timeTarget: "8 min",
    title: "Investigate with the API Audit Log (Who Deleted It, Who Exec'd, Anonymous Access)",
    scenario: "Using `/var/log/kubernetes/audit/audit.log`, find who deleted Secret `db-pass`, who exec'd into Pods recently, and whether anonymous requests are reaching the API.",
    hint: "The audit log is compact JSON, one event per line, so `grep '\"key\":\"value\"'` chains work. `yq -p json` (preinstalled on CKS hosts) makes a single event readable.",
    solution: String.raw`AUD=/var/log/kubernetes/audit/audit.log
grep '"resource":"secrets"' $AUD | grep '"verb":"delete"' | grep '"name":"db-pass"' | tail -1
grep '"subresource":"exec"' $AUD | tail -5
grep '"username":"system:anonymous"' $AUD | tail -5
tail -n 1 $AUD | yq -p json -o yaml       # readable view of one event`,
    verify: String.raw`AUD=/var/log/kubernetes/audit/audit.log
grep '"name":"db-pass"' $AUD | tail -1 | yq -p json '.user.username, .verb, .responseStatus.code'`,
    deepDive: "`omitStages: [RequestReceived]` in the policy roughly halves duplicate events. Log secrets at Metadata so the audit trail shows WHO touched WHICH secret without storing the values."
  },
  {
    id: "lab-cks-15",
    cert: "CKS",
    domain: "Cluster Hardening",
    weight: "High Weight (Cluster Hardening 15% + Setup 15%)",
    timeTarget: "12 min",
    title: "Restrict Anonymous API Access Without Breaking Probes + Verify Platform Binaries",
    scenario: "Allow anonymous requests only to `/livez`, `/readyz` and `/healthz`, then prove that the kubelet on disk and the kube-apiserver binary inside its running container match the official hashes.",
    hint: "Use an `AuthenticationConfiguration` with an `anonymous` block and `conditions`, pass it with `--authentication-config`, and REMOVE `--anonymous-auth`. For binaries: `sha256sum --check` / `sha512sum`, and `/proc/<pid>/root/...` to reach a binary inside a shell-less image.",
    solution: String.raw`# /etc/kubernetes/auth/authn.yaml  (apiVersion v1beta1 on older clusters — copy the header from the "Authenticating" docs page)
mkdir -p /etc/kubernetes/auth
cat > /etc/kubernetes/auth/authn.yaml <<'EOF'
apiVersion: apiserver.config.k8s.io/v1
kind: AuthenticationConfiguration
anonymous:
  enabled: true
  conditions:
  - path: /livez
  - path: /readyz
  - path: /healthz
EOF
cp /etc/kubernetes/manifests/kube-apiserver.yaml /root/kube-apiserver-authn.bak
# kube-apiserver.yaml: REMOVE --anonymous-auth (it can't be combined with an anonymous block), ADD
#   - --authentication-config=/etc/kubernetes/auth/authn.yaml
#   plus a volume + volumeMount for /etc/kubernetes/auth (readOnly)

# Binary verification
VER=$(kubelet --version | awk '{print $2}')
curl -LO "https://dl.k8s.io/release/$VER/bin/linux/amd64/kubelet.sha256"
echo "$(cat kubelet.sha256)  /usr/bin/kubelet" | sha256sum --check
#   no internet? compare against the hash the task gives you (often sha512sum)
sha512sum /proc/$(pgrep -o kube-apiserver)/root/usr/local/bin/kube-apiserver`,
    verify: String.raw`curl -sk https://127.0.0.1:6443/livez; echo                                        # ok
curl -sk -o /dev/null -w '%{http_code}\n' https://127.0.0.1:6443/api/v1/namespaces    # 401
kubectl get pods -n kube-system | grep apiserver`,
    deepDive: "The anonymous configuration is stable since v1.34. Other common hardening flags (only when asked): `--profiling=false`, `--authorization-mode=Node,RBAC`, and `NodeRestriction` in `--enable-admission-plugins`."
  },
  {
    id: "lab-cks-16",
    cert: "CKS",
    domain: "System Hardening",
    weight: "Medium Weight (System Hardening 10%)",
    timeTarget: "8 min",
    title: "Shrink the Node's Attack Surface (Services, Packages, docker Group, Sudo, Host Firewall)",
    scenario: "Remove an unneeded listening service and its package, take a user out of the docker group, find exposed Docker sockets and passwordless sudo rules, and apply a minimal host firewall.",
    hint: "`ss -tlnp` → owning unit → `systemctl disable --now` + `mask` → `apt purge`/`dnf remove`. `gpasswd -d <user> docker`. Look for `tcp://` in the Docker daemon config and `NOPASSWD` in sudoers.",
    solution: String.raw`ss -tlnp
systemctl list-units --type=service --state=running
systemctl disable --now <svc> && systemctl mask <svc>
apt purge -y <pkg>                                   # RHEL: dnf remove -y <pkg>
getent group docker && gpasswd -d <user> docker      # docker group membership = root on the host
ls -l /var/run/docker.sock
grep -rn 'tcp://' /etc/docker/daemon.json /lib/systemd/system/docker.service /etc/systemd/system/docker.service.d/ 2>/dev/null
grep -rn NOPASSWD /etc/sudoers /etc/sudoers.d/
ufw default deny incoming && ufw allow 22/tcp && ufw allow 6443/tcp && ufw allow 10250/tcp && ufw --force enable`,
    verify: String.raw`ss -tlnp | grep <port> || echo closed
id <user>
ufw status numbered`,
    deepDive: "\"Least-privilege IAM\" on a node means local users, groups, sudo rules and SSH keys; \"minimize external access\" means host firewall rules and bind addresses. Only enable a host firewall on a cluster node when the task asks — it can break CNI and NodePort traffic."
  },
  {
    id: "lab-cks-17",
    cert: "CKS",
    domain: "Minimize Microservice Vulnerabilities",
    weight: "High Weight (Microservices 20%)",
    timeTarget: "8 min",
    title: "Handle Secrets Beyond Encryption: etcd Exposure, Extraction & File Mounts",
    scenario: "Show what direct etcd access exposes for Secret `prod/db-pass`, extract its `password` value to `/root/db-pass.txt`, and change a workload to consume the Secret as a read-only file instead of an env var.",
    hint: "`etcdctl get /registry/secrets/<ns>/<name>` with the etcd certs; `kubectl get secret -o jsonpath='{.data.<key>}' | base64 -d`; a `secret` volume with `defaultMode: 0400` and `items`.",
    solution: String.raw`ETCDCTL_API=3 etcdctl --endpoints=https://127.0.0.1:2379 \
  --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt \
  --key=/etc/kubernetes/pki/etcd/server.key get /registry/secrets/prod/db-pass | strings | head
kubectl get secret db-pass -n prod -o jsonpath='{.data.password}' | base64 -d > /root/db-pass.txt

# Pod fragment: consume as a read-only file
volumes:
- name: creds
  secret:
    secretName: db-pass
    defaultMode: 0400
    items: [{ key: password, path: password }]
containers:
- name: app
  volumeMounts: [{ name: creds, mountPath: /etc/creds, readOnly: true }]`,
    verify: String.raw`kubectl exec -n prod <pod> -- ls -l /etc/creds
kubectl exec -n prod <pod> -- env | grep -i pass || echo "not in env"`,
    deepDive: "Env vars are readable by anything that can read /proc/<pid>/environ and are inherited by child processes; files can be permissioned and update in place (unless mounted with subPath). Mark static Secrets `immutable: true`."
  },
  {
    id: "lab-cks-18",
    cert: "CKS",
    domain: "Cluster Setup",
    weight: "Reference Card (Cilium & Istio — Allowed Docs)",
    timeTarget: "5 min",
    title: "Cilium & Istio Fields to Recognise (Reference Card)",
    scenario: "You don't need to memorise these. Know they exist, then copy the exact YAML from docs.cilium.io or istio.io/latest/docs — both are allowed in CKS. Find one example of each field in the docs as a navigation drill.",
    hint: "Search docs.cilium.io for \"deny policies\", \"entities\", \"DNS based\" and \"mutual authentication\"; istio.io for PeerAuthentication, AuthorizationPolicy and ambient mode.",
    solution: String.raw`# CiliumNetworkPolicy (cilium.io/v2)
ingressDeny / egressDeny            # deny rules win over allow rules
fromEntities / toEntities           # world, cluster, host, kube-apiserver, ...
toFQDNs                             # needs a DNS rule so the proxy sees the lookups
icmps                               # ICMP type matching
authentication: { mode: required }  # mutual authentication (needs SPIRE enabled)

# Cilium transparent encryption (Helm values) and the check
encryption.enabled=true  encryption.type=wireguard
cilium encryption status

# Istio
PeerAuthentication mtls.mode: STRICT     # per namespace, or mesh-wide in istio-system
AuthorizationPolicy                      # L7 allow/deny rules
istio-injection=enabled                  # restart existing Pods afterwards
istio.io/dataplane-mode=ambient          # ambient mode: no sidecars`,
    verify: String.raw`kubectl get cnp,ccnp -A
kubectl get peerauthentication,authorizationpolicy -A`,
    deepDive: "Knowing which docs page holds the example is worth more than memorising YAML: in the exam you copy from docs.cilium.io / istio.io, then adapt names, labels and ports."
  }
];
