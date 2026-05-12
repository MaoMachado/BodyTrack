import jsPDF from "jspdf";

export function exportComparePdf(recordA: any, recordB: any, userName: string) {
  const doc = new jsPDF();
  const fechaA = new Date(recordA.fecha_medicion).toLocaleDateString('es-CO')
  const fechaB = new Date(recordB.fecha_medicion).toLocaleDateString('es-CO')

  //Colores
  const PURPLE = [124, 58, 237] as const
  const DARK = [17, 24, 39] as const
  const GRAY = [107, 114, 125] as const
  const GREEN = [34, 197, 94] as const
  const RED = [239, 68, 68] as const

  // HEADER
  doc.setFillColor(...PURPLE)
  doc.rect(0, 0, 210, 35, 'F')

  doc.setTextColor(255, 255, 255)
  doc.setFontSize(20)
  doc.setFont('helvetica', 'bold')
  doc.text('BodyTrack', 14, 15)

  doc.setFontSize(11)
  doc.setFont('helvetica', 'normal')
  doc.text('Informe comparativo', 14, 24)

  doc.setFontSize(9)
  doc.text(`Generado: ${new Date().toLocaleDateString('es-CO')}`, 140, 24)

  // --- Nombre usuario ---
  doc.setTextColor(...DARK)
  doc.setFontSize(14)
  doc.setFont('helvetica', 'bold')
  doc.text(userName, 14, 48)

  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(...GRAY)
  doc.text(`${fechaA}  →  ${fechaB}`, 14, 56)

  // --- Tabla de métricas ---
  const METRICS = [
    { key: 'peso_kg', label: 'Peso', unit: 'kg', mejora: 'down' },
    { key: 'imc', label: 'IMC', unit: '', mejora: 'down' },
    { key: 'grasa_corporal_pct', label: 'Grasa corporal', unit: '%', mejora: 'down' },
    { key: 'grasa_subcutanea_pct', label: 'Grasa subcutánea', unit: '%', mejora: 'down' },
    { key: 'grasa_visceral', label: 'Grasa visceral', unit: '', mejora: 'down' },
    { key: 'musculo_esqueletico_pct', label: 'Músculo esquelético', unit: '%', mejora: 'up' },
    { key: 'masa_muscular_kg', label: 'Masa muscular', unit: 'kg', mejora: 'up' },
    { key: 'peso_sin_grasa_kg', label: 'Peso sin grasa', unit: 'kg', mejora: 'up' },
    { key: 'agua_corporal_pct', label: 'Agua corporal', unit: '%', mejora: 'up' },
    { key: 'masa_osea_kg', label: 'Masa ósea', unit: 'kg', mejora: 'up' },
    { key: 'proteina_pct', label: 'Proteína', unit: '%', mejora: 'up' },
    { key: 'tmb_kcal', label: 'TMB', unit: 'kcal', mejora: 'up' },
  ]

  // Cabecera de tabla
  let y = 68
  doc.setFillColor(243, 244, 246)
  doc.rect(14, y, 182, 8, 'F')
  doc.setTextColor(...DARK)
  doc.setFontSize(9)
  doc.setFont('helvetica', 'bold')
  doc.text('Métrica', 16, y + 5.5)
  doc.text('Anterior', 90, y + 5.5)
  doc.text('Diferencia', 120, y + 5.5)
  doc.text('Actual', 162, y + 5.5)

  y += 10

  METRICS.forEach(({ key, label, unit, mejora }, i) => {
    const valA = Number(recordA[key]) || 0
    const valB = Number(recordB[key]) || 0
    const diff = valB - valA
    const isMejora = mejora === 'up' ? diff > 0 : diff < 0
    const isEqual = diff === 0

    // Fondo alternado
    if (i % 2 === 0) {
      doc.setFillColor(249, 250, 251)
      doc.rect(14, y - 1, 182, 8, 'F')
    }

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.setTextColor(...DARK)
    doc.text(label, 16, y + 5)
    doc.text(`${valA}${unit}`, 90, y + 5)

    // Diferencia con color
    if (isEqual) {
      doc.setTextColor(...GRAY)
      doc.text('— igual', 120, y + 5)
    } else {
      const diffColor = isMejora ? GREEN : RED
      doc.setTextColor(diffColor[0], diffColor[1], diffColor[2])
      const arrow = diff > 0 ? '▲' : '▼'
      doc.text(`${arrow} ${Math.abs(diff).toFixed(2)}${unit}`, 120, y + 5)
    }

    const valColor = isMejora ? GREEN : isEqual ? DARK : RED
    doc.setTextColor(valColor[0], valColor[1], valColor[2])
    doc.setFont('helvetica', 'bold')
    doc.text(`${valB}${unit}`, 162, y + 5)

    y += 9
  })

  // --- Resumen ---
  y += 6
  const mejoras = METRICS.filter(({ key, mejora }) => {
    const diff = (Number(recordB[key]) || 0) - (Number(recordA[key]) || 0)
    return mejora === 'up' ? diff > 0 : diff < 0
  }).length
  const retrocesos = METRICS.filter(({ key, mejora }) => {
    const diff = (Number(recordB[key]) || 0) - (Number(recordA[key]) || 0)
    return diff !== 0 && (mejora === 'up' ? diff < 0 : diff > 0)
  }).length
  const iguales = METRICS.length - mejoras - retrocesos

  doc.setFillColor(...PURPLE)
  doc.rect(14, y, 182, 24, 'F')

  doc.setTextColor(255, 255, 255)
  doc.setFontSize(10)
  doc.setFont('helvetica', 'bold')
  doc.text('Resumen', 16, y + 7)

  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  doc.text(`✓ ${mejoras} mejoras`, 16, y + 16)
  doc.text(`✗ ${retrocesos} retrocesos`, 80, y + 16)
  doc.text(`— ${iguales} sin cambio`, 144, y + 16)

  // --- Footer ---
  doc.setTextColor(...GRAY)
  doc.setFontSize(8)
  doc.text('Generado por BodyTrack', 14, 285)

  // Guarda el archivo
  doc.save(`bodytrack_${userName.replace(' ', '_')}_${fechaA}_vs_${fechaB}.pdf`)
}
