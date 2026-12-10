# AWS EC2 + S3 Practice

A simple static website for practising EC2 and S3.

- **EC2** hosts the website with Apache and shows its own instance details.
- **S3** stores the images that the page displays.

## Files

| File | Purpose |
|------|---------|
| `index.html`, `style.css`, `app.js` | The website |
| `config.js` | Your S3 bucket URL and image names (edit this) |
| `setup.sh` | EC2 User Data script: installs Apache and deploys the site |
| `s3-images/` | Sample images to upload to your bucket |

---

## Part 1: S3 (store the images)

1. Open **S3 → Create bucket**. Pick a unique name (e.g. `arvin-practice-123`) and a region (e.g. `ap-south-1`).
2. Uncheck **Block all public access** and confirm.
3. Upload the 3 files from `s3-images/`.
4. Go to **Permissions → Bucket policy** and paste (replace the bucket name):

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicRead",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::YOUR-BUCKET-NAME/*"
    }
  ]
}
```

5. Open one object and copy its **Object URL** to test it in a browser.
   Your bucket URL is that URL without the file name, e.g.
   `https://arvin-practice-123.s3.ap-south-1.amazonaws.com`

6. Put that bucket URL in `config.js` (`S3_BUCKET_URL`) and push the change to GitHub.

## Part 2: EC2 (host the website)

1. Open **EC2 → Launch instance**.
   - AMI: **Amazon Linux 2023**
   - Type: **t2.micro** / **t3.micro** (free tier)
   - Key pair: create or choose one (for SSH)
   - Security group: allow **SSH (22)** from My IP and **HTTP (80)** from Anywhere
2. Under **Advanced details → User data**, paste the contents of `setup.sh`.
3. Launch. Wait 2–3 minutes, then open `http://<public-ip>` in your browser.

You should see the instance details at the top and the S3 images below.

### Or deploy manually over SSH

```bash
ssh -i your-key.pem ec2-user@<public-ip>
sudo dnf install -y httpd git
git clone https://github.com/arvinode/aws-ec2-s3-practice.git
sudo cp aws-ec2-s3-practice/*.html aws-ec2-s3-practice/*.css aws-ec2-s3-practice/*.js /var/www/html/
sudo systemctl enable --now httpd
```

(The EC2 details table only fills in when `setup.sh` is used, since it creates `instance-info.json`.)

### Update the site after a change

```bash
cd aws-ec2-s3-practice && git pull
sudo cp *.html *.css *.js /var/www/html/
```

## Troubleshooting

| Problem | Check |
|---------|-------|
| Page does not open | Security group allows HTTP 80; use `http://` not `https://`; `sudo systemctl status httpd` |
| Images fail to load | `S3_BUCKET_URL` in `config.js`; files uploaded; bucket policy saved; Block Public Access off |
| EC2 details show "-" | User data runs only on first boot. Check `/var/log/cloud-init-output.log` |

## Clean up (avoid charges)

- Terminate the EC2 instance.
- Empty and delete the S3 bucket.
