'use client';

import { useState } from 'react';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { saveAs } from 'file-saver';

// Datos basados en el JSON proporcionado
const sampleData = {
  numero_autorizacion: "298756457",
  tipo_documento_paciente: "CC",
  numero_documento_paciente: "102238",
  apellidos_y_nombres_paciente: "RODRIGUEZ RODRIGUEZ LINA",
  edad_paciente: 30,
  regimen: "S",
  descripcion_servicio: "HOTEL HABITACION SENCILLA YOPAL",
  destino: "YOPAL",
  cantidad_servicios_autorizados: 8,
  numero_contacto: "3100000000",
  requiere_acompañante: false,
  tipo_documento_acompañante: "N/A",
  numero_documento_acompañante: "N/A",
  apellidos_y_nombres_acompañante: "N/A",
  parentesco_acompañante: "N/A",
  fecha_cita: "2025-09-30",
  hora_cita: "07:00",
  fecha_ultima_cita: "2025-10-01",
  hora_ultima_cita: "06:00",
  POS: "ejemplo",
  MIPRES: "ejemplo",
  fecha_check_in: "2025-09-29",
  fecha_check_out: "2025-10-02",
  correo: "rodriguez@hotmail.com",
  hotel_asignado: "Ilar 74",
  observaciones: "SOLO SERVICIO DE ALOJAMIENTO NO CUBRE TRANSPORTES NI ALIMENTACION"
};

export default function GenerarPDF() {
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const handleGeneratePDF = async () => {
    setIsLoading(true);
    setMessage('');

    try {
      // Cargar el PDF base
      const pdfUrl = '/CONFIRMACION-RESERVA.pdf';
      const existingPdfBytes = await fetch(pdfUrl).then(res => res.arrayBuffer());
      
      // Crear un nuevo PDFDocument
      const pdfDoc = await PDFDocument.load(existingPdfBytes);
      const pages = pdfDoc.getPages();
      const firstPage = pages[0];
      
      // Obtener la fuente
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
      
      const { width, height } = firstPage.getSize();
      
      // Función para agregar texto al PDF
      const addText = (text: string, x: number, y: number, fontSize: number = 10, isBold: boolean = false) => {
        firstPage.drawText(text, {
          x,
          y,
          size: fontSize,
          font: isBold ? boldFont : font,
          color: rgb(0, 0, 0), // Negro
        });
      };

      // Mapear los datos del JSON a las posiciones específicas del PDF
      // Posiciones ajustadas para alinearse correctamente con las etiquetas
      
      // 1. Hotel asignado - frente a "HOTEL" en la sección de información del hotel
      addText(sampleData.hotel_asignado, 140, height - 180, 10);
      
      // 2. Número de autorización - al lado de "Confirmamos Reserva de la siguiente manera"
      addText(sampleData.numero_autorizacion, 310, height - 310, 10);
      
      // 3. Nombre del paciente - frente a "Huésped(es)"
      addText(sampleData.apellidos_y_nombres_paciente, 170, height - 330, 10);
      
      // 4. Documento paciente - debajo del nombre con espacio
      addText(sampleData.numero_documento_paciente, 170, height - 340, 10);
      
      // 5. Fecha check-in - frente a "Fecha de Llegada" (subido un poquito)
      addText(formatDate(sampleData.fecha_check_in), 180, height - 355, 10);
      
      // 6. Fecha check-out - frente a "Fecha de Salida" (subido un poquito)
      addText(formatDate(sampleData.fecha_check_out), 180, height - 370, 10);
      
      // 7. Número de contacto - justo debajo del número de autorización
      addText("Teléfono:", 400, height - 335, 10);
      addText(sampleData.numero_contacto, 470, height - 335, 10);
      
      // 8. Observaciones - frente a "Observaciones"
      const observacionesLines = sampleData.observaciones.split(' ');
      let currentY = height - 480;
      let currentLine = '';
      
      for (const word of observacionesLines) {
        if (currentLine.length + word.length > 60) {
          addText(currentLine, 170, currentY, 9);
          currentY -= 15;
          currentLine = word + ' ';
        } else {
          currentLine += word + ' ';
        }
      }
      if (currentLine) {
        addText(currentLine, 170, currentY, 9);
      }

      // Guardar el PDF modificado
      const pdfBytes = await pdfDoc.save();
      
      // Descargar el archivo
      const blob = new Blob([pdfBytes as BlobPart], { type: 'application/pdf' });
      saveAs(blob, `confirmacion-reserva-${sampleData.numero_autorizacion}.pdf`);
      
      setMessage('PDF generado y descargado exitosamente!');
      
    } catch (error) {
      console.error('Error generating PDF:', error);
      setMessage('Error al generar el PDF. Asegúrate de que el archivo CONFIRMACION-RESERVA.pdf esté en la carpeta public/');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full bg-white shadow-lg rounded-lg p-8">
        <h1 className="text-2xl font-bold text-center mb-6 text-gray-800">
          Generar Comprobante
        </h1>
        
        <div className="space-y-4">
          <div className="bg-gray-100 p-4 rounded-lg">
            <h3 className="font-semibold mb-2 text-gray-800">Datos del paciente:</h3>
            <p className="text-sm text-gray-700"><strong className="text-gray-900">Nombre:</strong> {sampleData.apellidos_y_nombres_paciente}</p>
            <p className="text-sm text-gray-700"><strong className="text-gray-900">Documento:</strong> {sampleData.numero_documento_paciente}</p>
            <p className="text-sm text-gray-700"><strong className="text-gray-900">Hotel:</strong> {sampleData.hotel_asignado}</p>
            <p className="text-sm text-gray-700"><strong className="text-gray-900">Check-in:</strong> {formatDate(sampleData.fecha_check_in)}</p>
            <p className="text-sm text-gray-700"><strong className="text-gray-900">Check-out:</strong> {formatDate(sampleData.fecha_check_out)}</p>
          </div>
          
          <button
            onClick={handleGeneratePDF}
            disabled={isLoading}
            className="w-full bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white font-medium py-3 px-4 rounded-lg transition-colors"
          >
            {isLoading ? 'Generando...' : 'Descargar comprobante'}
          </button>
          
          {message && (
            <div className={`text-center py-2 px-4 rounded-lg ${
              message.includes('exitosamente') 
                ? 'bg-green-100 text-green-800' 
                : 'bg-red-100 text-red-800'
            }`}>
              {message}
            </div>
          )}
          
          <button
            onClick={() => window.location.href = '/'}
            className="w-full bg-gray-600 hover:bg-gray-700 text-white font-medium py-3 px-4 rounded-lg transition-colors"
          >
            Volver al inicio
          </button>
        </div>
      </div>
    </div>
  );
}
