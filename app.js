document.addEventListener('DOMContentLoaded', () => {
  const uploadInput = document.getElementById('upload');
  const preview = document.getElementById('preview');
  const result = document.getElementById('result');
  const rangeInput = document.getElementById('range');
  const downloadBtn = document.getElementById('download');
  const shareBtn = document.getElementById('share');
  const uploadBox = document.querySelector('.upload-area');

  let originalImage = null;
  let pixelatedDataUrl = null;

  // load image
  function handleImage(file) {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        originalImage = img;
        preview.innerHTML = '';

        const container = document.createElement('div');
        container.style.position = 'relative';
        container.appendChild(img);

        const removeBtn = document.createElement('button');
        removeBtn.classList.add('remove-btn');
        removeBtn.innerText = '×';
        removeBtn.onclick = () => {
          originalImage = null;
          preview.innerHTML = 'Your image will appear here';
          result.innerHTML = 'Your pixelated image will appear here';
        };

        preview.appendChild(container);
        container.appendChild(removeBtn);

        applyPixelation();
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  // apply pixelation effect
  function applyPixelation() {
    if (!originalImage) return;

    const pixelSize = parseInt(rangeInput.value);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    // 크기 제한 (너비 최대 500px)
    const scale = Math.min(1, 500 / originalImage.width);
    canvas.width = originalImage.width * scale;
    canvas.height = originalImage.height * scale;

    ctx.imageSmoothingEnabled = false;

    // 축소 & 확대
    ctx.drawImage(originalImage, 0, 0, canvas.width / pixelSize, canvas.height / pixelSize);
    ctx.drawImage(
      canvas,
      0,
      0,
      canvas.width / pixelSize,
      canvas.height / pixelSize,
      0,
      0,
      canvas.width,
      canvas.height
    );

    pixelatedDataUrl = canvas.toDataURL();
    const outputImg = new Image();
    outputImg.src = pixelatedDataUrl;
    result.innerHTML = '';
    result.appendChild(outputImg);
  }

  // file upload
  uploadInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      alert("You can only upload images under 10MB!");
      return;
    }

    handleImage(file);
  });

  // drag & drop
  uploadBox.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadBox.style.backgroundColor = '';
    const file = e.dataTransfer.files[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      alert("You can only upload images under 10MB!");
      return;
    }

    handleImage(file);
  });

  // slider
  rangeInput.addEventListener('input', applyPixelation);

  // download
  downloadBtn.addEventListener('click', () => {
    if (!pixelatedDataUrl) return;
    const link = document.createElement('a');
    link.href = pixelatedDataUrl;
    link.download = 'pixelated-image.png';
    link.click();
  });

  // share
  shareBtn.addEventListener('click', async () => {
    if (!pixelatedDataUrl || !navigator.canShare) {
      alert('Sharing is not supported on this device.');
      return;
    }

    const response = await fetch(pixelatedDataUrl);
    const blob = await response.blob();
    const file = new File([blob], 'pixelated.png', { type: blob.type });

    try {
      await navigator.share({
        files: [file],
      });
    } catch (err) {
      console.error('Share failed:', err);
    }
  });

  // dark mode
  if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
    document.body.classList.add('dark');
  }
});
