// Simple PDF Generation using browser's print functionality
// This creates a printable/exportable version without external dependencies

export const generateMedicalRecordHTML = (patientData, medicalRecords) => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
        <title>Medical Records - ${patientData.name}</title>
        <style>
            body { 
                font-family: Arial, sans-serif; 
                margin: 40px; 
                color: #333;
                line-height: 1.6;
            }
            .header { 
                text-align: center; 
                border-bottom: 3px solid #2563eb; 
                padding-bottom: 20px; 
                margin-bottom: 30px; 
            }
            .header h1 { 
                color: #2563eb; 
                margin: 0; 
                font-size: 28px; 
            }
            .header p { 
                margin: 5px 0; 
                color: #666; 
            }
            .patient-info { 
                background: #f8fafc; 
                padding: 20px; 
                border-radius: 8px; 
                margin-bottom: 30px; 
            }
            .patient-info h2 { 
                color: #1e40af; 
                margin-top: 0; 
                border-bottom: 2px solid #93c5fd; 
                padding-bottom: 10px; 
            }
            .info-grid { 
                display: grid; 
                grid-template-columns: 1fr 1fr; 
                gap: 15px; 
            }
            .info-item { 
                display: flex; 
            }
            .info-label { 
                font-weight: bold; 
                width: 100px; 
            }
            .records-section h2 { 
                color: #1e40af; 
                border-bottom: 2px solid #93c5fd; 
                padding-bottom: 10px; 
            }
            .record { 
                border: 1px solid #e5e7eb; 
                border-radius: 8px; 
                padding: 20px; 
                margin-bottom: 20px; 
                background: white; 
                box-shadow: 0 1px 3px rgba(0,0,0,0.1); 
            }
            .record-header { 
                background: #eff6ff; 
                margin: -20px -20px 15px -20px; 
                padding: 15px 20px; 
                border-radius: 8px 8px 0 0; 
                border-bottom: 1px solid #bfdbfe; 
            }
            .record-date { 
                font-weight: bold; 
                color: #1d4ed8; 
                font-size: 16px; 
            }
            .record-service { 
                color: #059669; 
                font-weight: 500; 
            }
            .record-content { 
                display: grid; 
                grid-template-columns: 1fr 1fr; 
                gap: 20px; 
            }
            .record-field { 
                margin-bottom: 15px; 
            }
            .record-field strong { 
                color: #374151; 
                display: block; 
                margin-bottom: 5px; 
            }
            .record-field p { 
                margin: 0; 
                padding: 8px; 
                background: #f9fafb; 
                border-radius: 4px; 
                border-left: 3px solid #60a5fa; 
            }
            .vital-signs { 
                background: #fef3c7; 
                padding: 15px; 
                border-radius: 6px; 
                border-left: 4px solid #f59e0b; 
            }
            .vital-signs h4 { 
                margin-top: 0; 
                color: #92400e; 
            }
            .vital-item { 
                display: flex; 
                justify-content: space-between; 
                margin: 5px 0; 
            }
            .footer { 
                margin-top: 40px; 
                text-align: center; 
                color: #6b7280; 
                border-top: 1px solid #e5e7eb; 
                padding-top: 20px; 
            }
            @media print {
                body { margin: 20px; }
                .record { page-break-inside: avoid; }
            }
        </style>
    </head>
    <body>
        <div class="header">
            <h1>Medical Records Report</h1>
            <p>Comprehensive Medical History</p>
            <p>Generated on ${new Date().toLocaleDateString()}</p>
        </div>

        <div class="patient-info">
            <h2>Patient Information</h2>
            <div class="info-grid">
                <div class="info-item">
                    <span class="info-label">Name:</span>
                    <span>${patientData.name || 'N/A'}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Email:</span>
                    <span>${patientData.email || 'N/A'}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Phone:</span>
                    <span>${patientData.phone || 'N/A'}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Age:</span>
                    <span>${patientData.age || 'N/A'}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Gender:</span>
                    <span>${patientData.gender || 'N/A'}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Address:</span>
                    <span>${patientData.address || 'N/A'}</span>
                </div>
            </div>
        </div>

        <div class="records-section">
            <h2>Medical Records History (${medicalRecords.length} records)</h2>
            ${medicalRecords.map(record => `
                <div class="record">
                    <div class="record-header">
                        <div class="record-date">${new Date(record.appointment_date).toLocaleDateString()}</div>
                        <div class="record-service">${record.service_type || 'General Consultation'}</div>
                    </div>
                    <div class="record-content">
                        <div>
                            ${record.doctor_notes ? `
                                <div class="record-field">
                                    <strong>Doctor's Notes:</strong>
                                    <p>${record.doctor_notes}</p>
                                </div>
                            ` : ''}
                            ${record.diagnosis ? `
                                <div class="record-field">
                                    <strong>Diagnosis:</strong>
                                    <p>${record.diagnosis}</p>
                                </div>
                            ` : ''}
                            ${record.treatment_given ? `
                                <div class="record-field">
                                    <strong>Treatment Given:</strong>
                                    <p>${record.treatment_given}</p>
                                </div>
                            ` : ''}
                        </div>
                        <div>
                            ${record.recommendations ? `
                                <div class="record-field">
                                    <strong>Recommendations:</strong>
                                    <p>${record.recommendations}</p>
                                </div>
                            ` : ''}
                            ${record.next_appointment_suggestion ? `
                                <div class="record-field">
                                    <strong>Next Appointment:</strong>
                                    <p>${record.next_appointment_suggestion}</p>
                                </div>
                            ` : ''}
                            ${record.vital_signs && Object.values(record.vital_signs).some(v => v) ? `
                                <div class="vital-signs">
                                    <h4>Vital Signs</h4>
                                    ${record.vital_signs.blood_pressure ? `<div class="vital-item"><span>Blood Pressure:</span><span>${record.vital_signs.blood_pressure}</span></div>` : ''}
                                    ${record.vital_signs.heart_rate ? `<div class="vital-item"><span>Heart Rate:</span><span>${record.vital_signs.heart_rate}</span></div>` : ''}
                                    ${record.vital_signs.temperature ? `<div class="vital-item"><span>Temperature:</span><span>${record.vital_signs.temperature}</span></div>` : ''}
                                    ${record.vital_signs.weight ? `<div class="vital-item"><span>Weight:</span><span>${record.vital_signs.weight}</span></div>` : ''}
                                    ${record.vital_signs.height ? `<div class="vital-item"><span>Height:</span><span>${record.vital_signs.height}</span></div>` : ''}
                                </div>
                            ` : ''}
                        </div>
                    </div>
                </div>
            `).join('')}
        </div>

        <div class="footer">
            <p>This is a confidential medical document. Please handle with appropriate care.</p>
            <p>Report generated from Healthcare Management System</p>
        </div>
    </body>
    </html>
  `;
  
  return html;
};

export const generateSingleMedicalRecordHTML = (patientData, medicalRecord) => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
        <title>Medical Record - ${patientData.name} - ${new Date(medicalRecord.appointment_date).toLocaleDateString()}</title>
        <style>
            body { 
                font-family: Arial, sans-serif; 
                margin: 40px; 
                color: #333;
                line-height: 1.6;
            }
            .header { 
                text-align: center; 
                border-bottom: 3px solid #2563eb; 
                padding-bottom: 20px; 
                margin-bottom: 30px; 
            }
            .header h1 { 
                color: #2563eb; 
                margin: 0; 
                font-size: 28px; 
            }
            .header p { 
                margin: 5px 0; 
                color: #666; 
            }
            .patient-info { 
                background: #f8fafc; 
                padding: 20px; 
                border-radius: 8px; 
                margin-bottom: 30px; 
            }
            .patient-info h2 { 
                color: #1e40af; 
                margin-top: 0; 
                border-bottom: 2px solid #93c5fd; 
                padding-bottom: 10px; 
            }
            .info-grid { 
                display: grid; 
                grid-template-columns: 1fr 1fr; 
                gap: 15px; 
            }
            .info-item { 
                display: flex; 
            }
            .info-label { 
                font-weight: bold; 
                width: 100px; 
            }
            .record { 
                border: 1px solid #e5e7eb; 
                border-radius: 8px; 
                padding: 20px; 
                margin-bottom: 20px; 
                background: white; 
                box-shadow: 0 1px 3px rgba(0,0,0,0.1); 
            }
            .record-header { 
                background: #eff6ff; 
                margin: -20px -20px 15px -20px; 
                padding: 15px 20px; 
                border-radius: 8px 8px 0 0; 
                border-bottom: 1px solid #bfdbfe; 
            }
            .record-date { 
                font-weight: bold; 
                color: #1d4ed8; 
                font-size: 18px; 
            }
            .record-service { 
                color: #059669; 
                font-weight: 500; 
                font-size: 14px;
                margin-top: 5px;
            }
            .record-content { 
                display: grid; 
                grid-template-columns: 1fr 1fr; 
                gap: 20px; 
            }
            .record-field { 
                margin-bottom: 15px; 
            }
            .record-field strong { 
                color: #374151; 
                display: block; 
                margin-bottom: 5px; 
            }
            .record-field p { 
                margin: 0; 
                padding: 8px; 
                background: #f9fafb; 
                border-radius: 4px; 
                border-left: 3px solid #60a5fa; 
            }
            .vital-signs { 
                background: #fef3c7; 
                padding: 15px; 
                border-radius: 6px; 
                border-left: 4px solid #f59e0b; 
            }
            .vital-signs h4 { 
                margin-top: 0; 
                color: #92400e; 
            }
            .vital-item { 
                display: flex; 
                justify-content: space-between; 
                margin: 5px 0; 
            }
            .footer { 
                margin-top: 40px; 
                text-align: center; 
                color: #6b7280; 
                border-top: 1px solid #e5e7eb; 
                padding-top: 20px; 
            }
            @media print {
                body { margin: 20px; }
                .record { page-break-inside: avoid; }
            }
        </style>
    </head>
    <body>
        <div class="header">
            <h1>Medical Record</h1>
            <p>Single Appointment Report</p>
            <p>Generated on ${new Date().toLocaleDateString()}</p>
        </div>

        <div class="patient-info">
            <h2>Patient Information</h2>
            <div class="info-grid">
                <div class="info-item">
                    <span class="info-label">Name:</span>
                    <span>${patientData.name || 'N/A'}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Email:</span>
                    <span>${patientData.email || 'N/A'}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Phone:</span>
                    <span>${patientData.phone || 'N/A'}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Age:</span>
                    <span>${patientData.age || 'N/A'}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Gender:</span>
                    <span>${patientData.gender || 'N/A'}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Address:</span>
                    <span>${patientData.address || 'N/A'}</span>
                </div>
            </div>
        </div>

        <div class="record">
            <div class="record-header">
                <div class="record-date">${new Date(medicalRecord.appointment_date).toLocaleDateString()}</div>
                <div class="record-service">${medicalRecord.service_type || 'General Consultation'}</div>
            </div>
            <div class="record-content">
                <div>
                    ${medicalRecord.doctor_notes ? `
                        <div class="record-field">
                            <strong>Doctor's Notes:</strong>
                            <p>${medicalRecord.doctor_notes}</p>
                        </div>
                    ` : ''}
                    ${medicalRecord.diagnosis ? `
                        <div class="record-field">
                            <strong>Diagnosis:</strong>
                            <p>${medicalRecord.diagnosis}</p>
                        </div>
                    ` : ''}
                    ${medicalRecord.treatment_given ? `
                        <div class="record-field">
                            <strong>Treatment Given:</strong>
                            <p>${medicalRecord.treatment_given}</p>
                        </div>
                    ` : ''}
                </div>
                <div>
                    ${medicalRecord.recommendations ? `
                        <div class="record-field">
                            <strong>Recommendations:</strong>
                            <p>${medicalRecord.recommendations}</p>
                        </div>
                    ` : ''}
                    ${medicalRecord.next_appointment_suggestion ? `
                        <div class="record-field">
                            <strong>Next Appointment:</strong>
                            <p>${medicalRecord.next_appointment_suggestion}</p>
                        </div>
                    ` : ''}
                    ${medicalRecord.vital_signs && Object.values(medicalRecord.vital_signs).some(v => v) ? `
                        <div class="vital-signs">
                            <h4>Vital Signs</h4>
                            ${medicalRecord.vital_signs.blood_pressure ? `<div class="vital-item"><span>Blood Pressure:</span><span>${medicalRecord.vital_signs.blood_pressure}</span></div>` : ''}
                            ${medicalRecord.vital_signs.heart_rate ? `<div class="vital-item"><span>Heart Rate:</span><span>${medicalRecord.vital_signs.heart_rate}</span></div>` : ''}
                            ${medicalRecord.vital_signs.temperature ? `<div class="vital-item"><span>Temperature:</span><span>${medicalRecord.vital_signs.temperature}</span></div>` : ''}
                            ${medicalRecord.vital_signs.weight ? `<div class="vital-item"><span>Weight:</span><span>${medicalRecord.vital_signs.weight}</span></div>` : ''}
                            ${medicalRecord.vital_signs.height ? `<div class="vital-item"><span>Height:</span><span>${medicalRecord.vital_signs.height}</span></div>` : ''}
                        </div>
                    ` : ''}
                </div>
            </div>
        </div>

        <div class="footer">
            <p>This is a confidential medical document. Please handle with appropriate care.</p>
            <p>Report generated from Healthcare Management System</p>
        </div>
    </body>
    </html>
  `;
  
  return html;
};

export const downloadHTMLAsPDF = (html, filename) => {
  // Create a new window with the HTML content
  const printWindow = window.open('', '_blank');
  printWindow.document.write(html);
  printWindow.document.close();
  
  // Wait for content to load, then trigger print dialog
  printWindow.onload = () => {
    printWindow.document.title = filename;
    printWindow.print();
  };
};

export const generateAppointmentReportHTML = (appointments, filters = {}) => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
        <title>Appointment History Report</title>
        <style>
            body { font-family: Arial, sans-serif; margin: 40px; color: #333; }
            .header { text-align: center; border-bottom: 3px solid #2563eb; padding-bottom: 20px; margin-bottom: 30px; }
            .header h1 { color: #2563eb; margin: 0; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
            th { background-color: #2563eb; color: white; }
            tr:nth-child(even) { background-color: #f9fafb; }
            .summary { background: #eff6ff; padding: 20px; border-radius: 8px; margin-bottom: 20px; }
            .summary h3 { color: #1e40af; margin-top: 0; }
            @media print { body { margin: 20px; } }
        </style>
    </head>
    <body>
        <div class="header">
            <h1>Appointment History Report</h1>
            <p>Generated on ${new Date().toLocaleDateString()}</p>
        </div>

        <div class="summary">
            <h3>Report Summary</h3>
            <p><strong>Total Appointments:</strong> ${appointments.length}</p>
            <p><strong>Date Range:</strong> ${filters.dateFrom || 'All'} to ${filters.dateTo || 'All'}</p>
            ${filters.status ? `<p><strong>Status Filter:</strong> ${filters.status}</p>` : ''}
        </div>

        <table>
            <thead>
                <tr>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Patient</th>
                    <th>Service</th>
                    <th>Request Status</th>
                    <th>Appointment Status</th>
                </tr>
            </thead>
            <tbody>
                ${appointments.map(apt => `
                    <tr>
                        <td>${new Date(apt.date).toLocaleDateString()}</td>
                        <td>${apt.time_slot}</td>
                        <td>${apt.patient_name}</td>
                        <td>${apt.service_type}</td>
                        <td>${apt.request_status}</td>
                        <td>${apt.appointment_status || 'N/A'}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    </body>
    </html>
  `;
  
  return html;
};
