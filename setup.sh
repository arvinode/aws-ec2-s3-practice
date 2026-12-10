#!/bin/bash
# EC2 User Data script (Amazon Linux 2023).
# Installs Apache, pulls this website from GitHub and writes instance details.

REPO_URL="https://github.com/arvinode/aws-ec2-s3-practice.git"

dnf update -y
dnf install -y httpd git

rm -rf /tmp/site
git clone "$REPO_URL" /tmp/site
cp -r /tmp/site/index.html /tmp/site/style.css /tmp/site/app.js /tmp/site/config.js /var/www/html/

# Read instance details from the metadata service (IMDSv2)
TOKEN=$(curl -s -X PUT "http://169.254.169.254/latest/api/token" -H "X-aws-ec2-metadata-token-ttl-seconds: 300")
meta() { curl -s -H "X-aws-ec2-metadata-token: $TOKEN" "http://169.254.169.254/latest/meta-data/$1"; }

cat > /var/www/html/instance-info.json <<EOF
{
  "instanceId": "$(meta instance-id)",
  "instanceType": "$(meta instance-type)",
  "az": "$(meta placement/availability-zone)",
  "privateIp": "$(meta local-ipv4)",
  "publicIp": "$(meta public-ipv4)"
}
EOF

systemctl enable httpd
systemctl start httpd
