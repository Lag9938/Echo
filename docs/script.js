/**
 * Echo — Scripts da Landing Page
 * Download direto sem intermediários e alta performance
 */

const GITHUB_REPO = 'Lag9938/Echo';
const DEFAULT_DIRECT_EXE = 'https://github.com/Lag9938/Echo/releases/latest';

async function configureDirectDownload() {
  const downloadBtn = document.getElementById('download-btn');
  const finalDownloadBtn = document.getElementById('final-download-btn');
  const navDownloadBtn = document.getElementById('nav-download-btn');
  const btnSub = document.getElementById('btn-subtext');
  const badgeVersionText = document.getElementById('badge-version-text');

  // Garante que o link padrão de download direto está configurado imediatamente
  if (downloadBtn) downloadBtn.href = DEFAULT_DIRECT_EXE;
  if (finalDownloadBtn) finalDownloadBtn.href = DEFAULT_DIRECT_EXE;
  if (navDownloadBtn) navDownloadBtn.href = DEFAULT_DIRECT_EXE;

  try {
    const response = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/releases`);
    if (!response.ok) return;
    
    const releases = await response.json();
    let directExeUrl = null;
    let targetVersion = '';

    for (const rel of releases) {
      if (rel.assets && Array.isArray(rel.assets)) {
        const exeAsset = rel.assets.find(a => 
          a.name.endsWith('.exe') && !a.name.includes('blockmap')
        );
        if (exeAsset && exeAsset.browser_download_url) {
          directExeUrl = exeAsset.browser_download_url;
          targetVersion = rel.tag_name || targetVersion;
          break;
        }
      }
    }

    if (directExeUrl) {
      if (downloadBtn) downloadBtn.href = directExeUrl;
      if (finalDownloadBtn) finalDownloadBtn.href = directExeUrl;
      if (navDownloadBtn) navDownloadBtn.href = directExeUrl;

      if (badgeVersionText) {
        badgeVersionText.textContent = `Echo ${targetVersion} disponível • Rápido, leve e direto`;
      }

      if (btnSub) {
        btnSub.textContent = `Versão ${targetVersion.replace(/^v/, '')} · Windows 10 e 11 · instalador oficial`;
      }
    }
  } catch (error) {
    console.warn('[Echo] Usando link de download direto padrão pré-configurado');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  configureDirectDownload();
});
