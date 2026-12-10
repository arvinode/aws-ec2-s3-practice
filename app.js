// ---- EC2 section: read instance-info.json created by setup.sh ----
fetch("instance-info.json")
  .then(function (res) {
    if (!res.ok) throw new Error("not found");
    return res.json();
  })
  .then(function (info) {
    document.getElementById("instance-id").textContent = info.instanceId;
    document.getElementById("instance-type").textContent = info.instanceType;
    document.getElementById("az").textContent = info.az;
    document.getElementById("private-ip").textContent = info.privateIp;
    document.getElementById("public-ip").textContent = info.publicIp;
    setStatus("ec2-status", "Running on EC2", true);
  })
  .catch(function () {
    setStatus("ec2-status", "instance-info.json not found: not running on EC2, or setup.sh has not run yet.", false);
  });

// ---- S3 section: show images from the bucket ----
document.getElementById("bucket-url").textContent = S3_BUCKET_URL;

var gallery = document.getElementById("gallery");
var loaded = 0;
var failed = 0;

S3_IMAGES.forEach(function (name) {
  var fig = document.createElement("figure");
  var img = document.createElement("img");
  var cap = document.createElement("figcaption");

  img.src = S3_BUCKET_URL + "/" + name;
  img.alt = name;
  cap.textContent = name;

  img.onload = function () { loaded++; updateS3Status(); };
  img.onerror = function () {
    failed++;
    cap.textContent = name + " (failed to load)";
    updateS3Status();
  };

  fig.appendChild(img);
  fig.appendChild(cap);
  gallery.appendChild(fig);
});

function updateS3Status() {
  if (loaded + failed < S3_IMAGES.length) return;
  if (failed === 0) {
    setStatus("s3-status", "All " + loaded + " images loaded from S3", true);
  } else {
    setStatus("s3-status", failed + " image(s) failed. Check the bucket URL in config.js, that the files are uploaded, and that the bucket policy allows public read.", false);
  }
}

function setStatus(id, text, ok) {
  var el = document.getElementById(id);
  el.textContent = text;
  el.className = "status " + (ok ? "ok" : "err");
}
