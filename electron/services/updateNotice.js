// O morcego do Echo em coordenadas 0–100, o mesmo desenho de src/components/icons/EchoLogo.tsx
const BAT = {
  head: 'M15 12 L39 31 Q50 27.5 61 31 L85 12 Q93 33 87 51 Q91 55 89 59 Q84 88 50 88 Q16 88 11 59 Q9 55 13 51 Q7 33 15 12 Z',
  leftEar: 'M18 21 L33 33 Q25 36 20 43 Q16 32 18 21 Z',
  rightEar: 'M82 21 L67 33 Q75 36 80 43 Q84 32 82 21 Z',
  wink: 'M57 57 Q65 48 73 56',
  smile: 'M39 70 Q50 79 62 69',
  fang: 'M53.5 74 L56.5 81 L59.5 72 Z'
}

// O Windows Forms não lê caminhos SVG nem tem curva quadrática: cada trecho vira linha ou Bézier cúbica
function gdiPath(name, d) {
  const lines = [`  $${name} = New-Object System.Drawing.Drawing2D.GraphicsPath`]
  const num = (v) => Number(v.toFixed(2))
  let at = [0, 0]
  for (const [, cmd, args] of d.matchAll(/([MLQZ])([^MLQZ]*)/g)) {
    const v = args.trim().split(/\s+/).map(Number)
    if (cmd === 'Z') lines.push(`  $${name}.CloseFigure()`)
    if (cmd === 'L') lines.push(`  $${name}.AddLine(${[...at, ...v].join(', ')})`)
    if (cmd === 'Q') {
      const [qx, qy, x, y] = v
      const c1 = [num(at[0] + (2 / 3) * (qx - at[0])), num(at[1] + (2 / 3) * (qy - at[1]))]
      const c2 = [num(x + (2 / 3) * (qx - x)), num(y + (2 / 3) * (qy - y))]
      lines.push(`  $${name}.AddBezier(${[...at, ...c1, ...c2, x, y].join(', ')})`)
    }
    if (cmd !== 'Z') at = v.slice(-2)
  }
  return lines
}

// A logo (quadrado coral com o morcego), 38 px, centrada em ($cx, $cy). As cores são da marca, iguais nos dois temas.
function logoScript() {
  return [
    'function Paint-Logo($g, $cx, $cy) {',
    '  $coralLogo = [System.Drawing.Color]::FromArgb(255, 107, 82)',
    '  $inkC = [System.Drawing.Color]::FromArgb(27, 21, 36); $paperC = [System.Drawing.Color]::FromArgb(255, 246, 239)',
    '  $coralB = New-Object System.Drawing.SolidBrush($coralLogo); $inkB = New-Object System.Drawing.SolidBrush($inkC); $paperB = New-Object System.Drawing.SolidBrush($paperC)',
    '  $tile = RoundRect ($cx - 19) ($cy - 19) 38 38 9; $g.FillPath($coralB, $tile); $tile.Dispose()',
    '  $state = $g.Save()',
    '  $g.TranslateTransform($cx, $cy); $g.ScaleTransform(0.304, 0.304); $g.TranslateTransform(-50, -50)',
    ...Object.entries(BAT).flatMap(([name, d]) => gdiPath(name, d)),
    '  $edge = New-Object System.Drawing.Pen($inkC, 3); $edge.LineJoin = "Round"',
    '  $g.FillPath($inkB, $head); $g.DrawPath($edge, $head)',
    '  $g.FillPath($coralB, $leftEar); $g.FillPath($coralB, $rightEar)',
    '  $g.FillEllipse($paperB, 26.5, 45, 17, 20); $g.FillEllipse($inkB, 32.4, 51.9, 9.2, 9.2); $g.FillEllipse($paperB, 37.2, 52.6, 3.2, 3.2)',
    '  $winkPen = New-Object System.Drawing.Pen($paperC, 4.5); $winkPen.StartCap = "Round"; $winkPen.EndCap = "Round"; $g.DrawPath($winkPen, $wink)',
    '  $smilePen = New-Object System.Drawing.Pen($paperC, 3.6); $smilePen.StartCap = "Round"; $smilePen.EndCap = "Round"; $g.DrawPath($smilePen, $smile)',
    '  $g.FillPath($paperB, $fang)',
    '  $g.Restore($state)',
    `  foreach ($o in $coralB, $inkB, $paperB, $edge, $winkPen, $smilePen, ${Object.keys(BAT).map((n) => '$' + n).join(', ')}) { $o.Dispose() }`,
    '}'
  ]
}

/**
 * A janelinha de aviso que aparece enquanto o Echo está fechado e o instalador trabalha ("Atualizando o Echo…",
 * "Voltando para a versão X…"). Ela roda num PowerShell solto, depois de o app já ter fechado, então não dá para ser
 * uma janela do Electron: o executável está sendo trocado. Por isso é desenhada à mão em Windows Forms, no
 * mesmo visual da tela de atualização do app (Aurora Dark): cantos arredondados, fundo grafite com um brilho
 * coral, a logo do Echo com anéis girando e uma barra de progresso que vai e volta. No aviso de falha o anel
 * dá lugar a um "!" vermelho e a barra some.
 *
 * Regras que não podem quebrar (a atualização nunca depende de o aviso aparecer):
 * - tudo que cria a janela fica dentro de try/catch; se falhar, `$form` fica nulo e o script segue sem aviso;
 * - o desenho só acontece quando o script "bombeia" a janela (Tick/Pump): quem espera deve chamar Pump, não
 *   Start-Sleep, ou a janela congela e o Windows a marca como "não respondendo".
 *
 * Devolve as linhas do script. Quem usa define `$form`, depois chama `Say 'título' 'subtítulo' ['busy'|'error']`.
 */
export function buildNoticeWindowScript({ width = 420, height = 128, title = '', subtitle = '', theme = 'dark' } = {}) {
  const light = theme === 'light'
  const q = (text) => String(text ?? '').replace(/'/g, "''")
  return [
    '$form = $null',
    `$script:notice = @{ Title = '${q(title)}'; Sub = '${q(subtitle)}'; Mode = 'busy'; Light = ${light ? '$true' : '$false'}; Clock = [Diagnostics.Stopwatch]::StartNew(); W = ${width}; H = ${height}; Scale = 1.0 }`,
    'function RoundRect($x, $y, $w, $h, $r) {',
    '  $p = New-Object System.Drawing.Drawing2D.GraphicsPath',
    '  $d = $r * 2',
    '  $p.AddArc($x, $y, $d, $d, 180, 90); $p.AddArc($x + $w - $d, $y, $d, $d, 270, 90)',
    '  $p.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90); $p.AddArc($x, $y + $h - $d, $d, $d, 90, 90)',
    '  $p.CloseFigure(); return $p',
    '}',
    ...logoScript(),
    // Desenho de um quadro. Coordenadas em "pixels lógicos" (o ScaleTransform cuida de telas com zoom).
    'function Paint-Notice($g) {',
    '  $n = $script:notice; $w = $n.W; $h = $n.H; $t = $n.Clock.Elapsed.TotalSeconds',
    "  $g.SmoothingMode = 'AntiAlias'; $g.TextRenderingHint = 'ClearTypeGridFit'; $g.ScaleTransform($n.Scale, $n.Scale)",
    '  $err = ($n.Mode -eq "error")',
    '  $L = $n.Light',
    // no claro a cor de destaque é a versão escura (a mesma do app) para ter contraste sobre o papel
    '  $coral = if ($err) { if ($L) { [System.Drawing.Color]::FromArgb(192, 57, 43) } else { [System.Drawing.Color]::FromArgb(248, 113, 113) } } else { if ($L) { [System.Drawing.Color]::FromArgb(191, 71, 54) } else { [System.Drawing.Color]::FromArgb(223, 109, 93) } }',
    // fundo chapado (sem degradê nem brilho colorido): grafite no escuro, papel quente no claro
    '  $bgc = if ($L) { [System.Drawing.Color]::FromArgb(251, 250, 247) } else { [System.Drawing.Color]::FromArgb(22, 22, 24) }',
    '  $bg = New-Object System.Drawing.SolidBrush($bgc); $g.FillRectangle($bg, 0, 0, $w, $h); $bg.Dispose()',
    // borda fina
    '  $linec = if ($L) { [System.Drawing.Color]::FromArgb(220, 216, 205) } else { [System.Drawing.Color]::FromArgb(42, 42, 46) }',
    '  $bp = RoundRect 0.5 0.5 ($w - 1) ($h - 1) 22; $pen = New-Object System.Drawing.Pen($linec, 1); $g.DrawPath($pen, $bp); $pen.Dispose(); $bp.Dispose()',
    // o "medalhão" à esquerda
    '  $cx = 56; $cy = $h / 2 - 2',
    '  $disc = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(34, $coral)); $g.FillEllipse($disc, $cx - 27, $cy - 27, 54, 54); $disc.Dispose()',
    '  if ($err) {',
    '    $rp = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(200, $coral), 2.5); $g.DrawEllipse($rp, $cx - 26, $cy - 26, 52, 52); $rp.Dispose()',
    '    $f = New-Object System.Drawing.Font("Segoe UI", 30, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel); $sf = New-Object System.Drawing.StringFormat; $sf.Alignment = "Center"; $sf.LineAlignment = "Center"',
    '    $tb = New-Object System.Drawing.SolidBrush($coral); $g.DrawString("!", $f, $tb, (New-Object System.Drawing.RectangleF(($cx - 27), ($cy - 27), 54, 54)), $sf); $tb.Dispose(); $f.Dispose(); $sf.Dispose()',
    '  } else {',
    // dois anéis em sentidos opostos
    '    $a1 = New-Object System.Drawing.Pen($coral, 3); $a1.StartCap = "Round"; $a1.EndCap = "Round"',
    '    $g.DrawArc($a1, $cx - 27, $cy - 27, 54, 54, ($t * 260) % 360, 110); $a1.Dispose()',
    '    $a2 = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(110, $coral), 2); $a2.StartCap = "Round"; $a2.EndCap = "Round"',
    '    $g.DrawArc($a2, $cx - 33, $cy - 33, 66, 66, 360 - (($t * 150) % 360), 70); $a2.Dispose()',
    // a logo do Echo no centro dos anéis
    '    Paint-Logo $g $cx $cy',
    '  }',
    // textos
    '  $sf2 = New-Object System.Drawing.StringFormat; $sf2.Trimming = "EllipsisWord"',
    '  $tf = New-Object System.Drawing.Font("Segoe UI Semibold", 18, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)',
    '  $sb = New-Object System.Drawing.Font("Segoe UI", 13, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)',
    '  $titlec = if ($L) { [System.Drawing.Color]::FromArgb(30, 30, 33) } else { [System.Drawing.Color]::FromArgb(242, 237, 239) }',
    '  $mutedc = if ($L) { [System.Drawing.Color]::FromArgb(95, 95, 102) } else { [System.Drawing.Color]::FromArgb(189, 182, 187) }',
    '  $white = New-Object System.Drawing.SolidBrush($titlec); $muted = New-Object System.Drawing.SolidBrush($mutedc)',
    '  $tx = 104; $tw = $w - $tx - 26',
    '  $titleTop = if ($err) { 26 } else { 24 }',
    '  $g.DrawString($n.Title, $tf, $white, (New-Object System.Drawing.RectangleF($tx, $titleTop, $tw, 26)), $sf2)',
    '  $g.DrawString($n.Sub, $sb, $muted, (New-Object System.Drawing.RectangleF($tx, ($titleTop + 28), $tw, 44)), $sf2)',
    '  $white.Dispose(); $muted.Dispose(); $tf.Dispose(); $sb.Dispose(); $sf2.Dispose()',
    // barra que vai e volta (só no aviso normal): não sabemos quanto falta, só que está andando
    '  if (-not $err) {',
    '    $bx = $tx; $by = $h - 28; $bw = $tw; $bh = 5',
    '    $track = RoundRect $bx $by $bw $bh 2.5; $trackc = if ($L) { [System.Drawing.Color]::FromArgb(30, 0, 0, 0) } else { [System.Drawing.Color]::FromArgb(36, 255, 255, 255) }; $tb2 = New-Object System.Drawing.SolidBrush($trackc); $g.FillPath($tb2, $track); $tb2.Dispose()',
    '    $g.SetClip($track); $ph = ($t * 0.75) % 1.4; $sx = $bx + ($ph - 0.4) * $bw; $sw = $bw * 0.4',
    '    $seg = New-Object System.Drawing.Drawing2D.LinearGradientBrush((New-Object System.Drawing.RectangleF($sx, $by, $sw, $bh)), [System.Drawing.Color]::FromArgb(240, 128, 112), $coral, 0)',
    '    $g.FillRectangle($seg, $sx, $by, $sw, $bh); $seg.Dispose(); $g.ResetClip(); $track.Dispose()',
    '  }',
    '  $g.ResetTransform()',
    '}',
    'try {',
    '  Add-Type -AssemblyName System.Windows.Forms, System.Drawing',
    // Sem isto o Windows estica a janela como imagem em telas com zoom e o texto fica borrado
    '  try { Add-Type -Name EchoDpi -Namespace EchoNotice -MemberDefinition \'[System.Runtime.InteropServices.DllImport("user32.dll")] public static extern bool SetProcessDPIAware();\'; [void][EchoNotice.EchoDpi]::SetProcessDPIAware() } catch {}',
    '  $probe = [System.Drawing.Graphics]::FromHwnd([IntPtr]::Zero); $script:notice.Scale = [Math]::Max(1.0, $probe.DpiX / 96.0); $probe.Dispose()',
    '  $pw = [int][Math]::Round($script:notice.W * $script:notice.Scale); $ph0 = [int][Math]::Round($script:notice.H * $script:notice.Scale)',
    '  $form = New-Object System.Windows.Forms.Form',
    "  $form.Text = 'Echo'; $form.FormBorderStyle = 'None'; $form.StartPosition = 'CenterScreen'",
    '  $form.Size = New-Object System.Drawing.Size($pw, $ph0); $form.TopMost = $true; $form.ShowInTaskbar = $false',
    light ? '  $form.BackColor = [System.Drawing.Color]::FromArgb(251, 250, 247)' : '  $form.BackColor = [System.Drawing.Color]::FromArgb(22, 22, 24)',
    "  [System.Windows.Forms.Form].GetProperty('DoubleBuffered', [Reflection.BindingFlags]'Instance,NonPublic').SetValue($form, $true, $null)",
    '  $rp0 = RoundRect 0 0 $pw $ph0 ([int](22 * $script:notice.Scale)); $form.Region = New-Object System.Drawing.Region($rp0); $rp0.Dispose()',
    '  $form.Add_Paint({ param($s, $e) try { Paint-Notice $e.Graphics } catch {} })',
    '  $form.Show(); [System.Windows.Forms.Application]::DoEvents()',
    '} catch { $form = $null; $script:noticeError = $_.Exception.Message }',
    // Muda o texto (e o modo) e redesenha
    "function Say($t, $s, $mode = 'busy') { $script:notice.Title = $t; $script:notice.Sub = $s; $script:notice.Mode = $mode; Tick }",
    // Um quadro: redesenha e processa os eventos da janela. Fora do try/catch acima de propósito: sem janela, não faz nada.
    'function Tick { if ($form) { try { $form.Invalidate(); [System.Windows.Forms.Application]::DoEvents() } catch {} } }',
    // Espera N segundos animando a janela a ~30 quadros por segundo (Start-Sleep puro a congelaria)
    'function Pump($seconds) { for ($i = 0; $i -lt [int]($seconds * 30); $i++) { Tick; Start-Sleep -Milliseconds 33 } }'
  ]
}
