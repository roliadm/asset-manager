import jsPDF from 'jspdf';
import type { Asset } from '../types/asset';

export const exportToCSV = (assets: Asset[]) => {
    const headers = ['ID', 'Hostname', 'Cespite', 'Tipo', 'Marca', 'Modello', 'S/N', 'OS', 'Azienda', 'Utente', 'Stato', 'Scadenza Garanzia', 'AD', 'Ivanti', 'Laboratorio', 'Note'];

    // Helper to escape CSV fields
    const escape = (val: any) => `"${String(val).replace(/"/g, '""')}"`;

    const rows = assets.map(a => [
        a.id,
        a.hostname,
        a.cespite,
        a.type,
        a.brand,
        a.model,
        a.serialNumber,
        a.os,
        a.company,
        a.user,
        a.state,
        a.warrantyExpiration,
        a.isAD ? 'Yes' : 'No',
        a.isIvanti ? 'Yes' : 'No',
        a.isLaboratory ? 'Yes' : 'No',
        a.notes || ''
    ].map(escape).join(','));

    const csvContent = "data:text/csv;charset=utf-8,"
        + [headers.join(','), ...rows].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `inventory_backup_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};

export const generateAssetPDF = (asset: Asset) => {
    const doc = new jsPDF();

    // Header
    doc.setFillColor(41, 128, 185); // Blue
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.text('Scheda Asset IT', 20, 25);
    doc.setFontSize(10);
    doc.text('Asset Manager Corporate', 150, 25);

    // Content
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);

    let y = 60;
    const lineHeight = 10;

    const addField = (label: string, value: string) => {
        doc.setFont('helvetica', 'bold');
        doc.text(`${label}:`, 20, y);
        doc.setFont('helvetica', 'normal');
        doc.text(value, 80, y);
        y += lineHeight;
    };

    addField('Hostname', asset.hostname);
    addField('Cespite', asset.cespite);
    addField('Tipologia', asset.type);
    addField('Marca', asset.brand);
    addField('Modello', asset.model);
    addField('Serial Number', asset.serialNumber);

    y += 5;
    addField('Sistema Operativo', asset.os);
    addField('Azienda', asset.company);
    addField('Utente Assegnatario', asset.user);
    addField('Stato Attuale', asset.state);

    y += 5;
    addField('Scadenza Garanzia', asset.warrantyExpiration || 'N/D');
    addField('Active Directory', asset.isAD ? 'Si' : 'No');
    addField('Ivanti Agent', asset.isIvanti ? 'Si' : 'No');
    addField('Laboratorio', asset.isLaboratory ? 'Si' : 'No');

    if (asset.notes) {
        y += 10;
        doc.setFont('helvetica', 'bold');
        doc.text('Note:', 20, y);
        y += 7;
        doc.setFont('helvetica', 'normal');
        const splitNotes = doc.splitTextToSize(asset.notes, 170);
        doc.text(splitNotes, 20, y);
        y += (splitNotes.length * 5) + 5;
    }

    if (asset.interventions && asset.interventions.length > 0) {
        y += 10;
        doc.setFillColor(230, 230, 230);
        doc.rect(20, y - 6, 170, 8, 'F');
        doc.setTextColor(0, 0, 0);
        doc.setFont('helvetica', 'bold');
        doc.text('Storico Interventi', 22, y);
        y += 10;

        doc.setFontSize(10);
        asset.interventions.forEach(int => {
            // Date & Tech
            doc.setFont('helvetica', 'bold');
            doc.text(`${int.date} | ${int.technician} (${int.type})`, 20, y);
            y += 5;

            // Desc
            doc.setFont('helvetica', 'normal');
            const descLines = doc.splitTextToSize(int.description, 160);
            doc.text(descLines, 25, y);

            y += (descLines.length * 5) + 5;

            // Page break check (simple)
            if (y > 270) {
                doc.addPage();
                y = 20;
            }
        });
    }

    // Footer
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(`Generato il ${new Date().toLocaleDateString()}`, 20, 280);

    doc.save(`${asset.hostname}_scheda.pdf`);
};
