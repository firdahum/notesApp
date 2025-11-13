export const showLoading = () => {
  const loader = document.createElement('div');
  loader.classList.add('loader');
  loader.innerHTML = '<div class="spinner"></div><p>Memuat...</p>';
  document.body.appendChild(loader);
};

export const hideLoading = () => {
  const loader = document.querySelector('.loader');
  if (loader) loader.remove();
};
