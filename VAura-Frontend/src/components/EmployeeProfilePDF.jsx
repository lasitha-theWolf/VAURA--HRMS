import React from 'react';
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';

// Create styles
const styles = StyleSheet.create({
  page: {
    flexDirection: 'column',
    backgroundColor: '#ffffff',
    padding: 30,
    fontFamily: 'Helvetica',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
    paddingBottom: 20,
    borderBottomWidth: 2,
    borderBottomColor: '#3B82F6',
  },
  companyInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    width: 50,
    height: 50,
    backgroundColor: '#3B82F6',
    borderRadius: 8,
    marginRight: 15,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  companyDetails: {
    flexDirection: 'column',
  },
  companyName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 5,
  },
  reportTitle: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 3,
  },
  reportDate: {
    fontSize: 10,
    color: '#9CA3AF',
  },
  employeePhoto: {
    width: 60,
    height: 60,
    backgroundColor: '#F3F4F6',
    borderRadius: 30,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  employeeInitials: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#6B7280',
  },
  employeeName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 5,
  },
  employeeTitle: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 2,
  },
  employeeId: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#3B82F6',
    marginBottom: 10,
    paddingBottom: 5,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 8,
    paddingVertical: 3,
  },
  infoLabel: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#374151',
    width: 120,
    marginRight: 10,
  },
  infoValue: {
    fontSize: 11,
    color: '#6B7280',
    flex: 1,
  },
  twoColumn: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  column: {
    width: '48%',
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 30,
    right: 30,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  footerText: {
    fontSize: 8,
    color: '#9CA3AF',
  },
  pageNumber: {
    fontSize: 8,
    color: '#9CA3AF',
  },
  statusBadge: {
    backgroundColor: '#10B981',
    color: '#ffffff',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    fontSize: 10,
    fontWeight: 'bold',
  },
  skillsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 5,
  },
  skillTag: {
    backgroundColor: '#F3F4F6',
    color: '#374151',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 3,
    fontSize: 9,
    marginRight: 4,
    marginBottom: 4,
  },
});

const EmployeeProfilePDF = ({ employee, company }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return '#10B981';
      case 'inactive':
        return '#6B7280';
      case 'terminated':
        return '#EF4444';
      case 'resigned':
        return '#8B5CF6';
      case 'on-leave':
        return '#F59E0B';
      case 'suspended':
        return '#F97316';
      default:
        return '#6B7280';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString || dateString === '') return 'N/A';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return 'N/A';
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch (error) {
      return 'N/A';
    }
  };

  const formatSkills = (skills) => {
    if (!skills || skills === '') return [];
    if (Array.isArray(skills)) {
      return skills.filter(skill => {
        if (!skill) return false;
        if (typeof skill === 'string') return skill.trim() !== '';
        if (typeof skill === 'object' && skill.name) return skill.name.trim() !== '';
        return false;
      }).map(skill => {
        if (typeof skill === 'string') return skill.trim();
        if (typeof skill === 'object' && skill.name) return skill.name.trim();
        return String(skill).trim();
      });
    }
    if (typeof skills === 'string') {
      return skills.split(',').map(skill => skill.trim()).filter(skill => skill !== '');
    }
    return [];
  };

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.companyInfo}>
            <View style={styles.logo}>
              <Text style={styles.logoText}>
                {company?.name && typeof company.name === 'string' && company.name.trim() ? 
                  company.name.split(' ').map(word => word.charAt(0)).join('').substring(0, 2).toUpperCase() : 
                  'HR'
                }
              </Text>
            </View>
            <View style={styles.companyDetails}>
              <Text style={styles.companyName}>{company?.name || 'HR Management System'}</Text>
              <Text style={styles.reportTitle}>Employee Profile Report</Text>
              <Text style={styles.reportDate}>Generated on {new Date().toLocaleDateString()}</Text>
            </View>
          </View>
        </View>

        {/* Employee Header */}
        <View style={{ flexDirection: 'row', marginBottom: 30 }}>
          <View style={styles.employeePhoto}>
            <Text style={styles.employeeInitials}>
              {(employee?.firstName || '').charAt(0) || 'E'}{(employee?.lastName || '').charAt(0) || 'E'}
            </Text>
          </View>
          <View style={{ marginLeft: 20, flex: 1 }}>
            <Text style={styles.employeeName}>
              {employee?.firstName || ''} {employee?.lastName || ''}
            </Text>
            <Text style={styles.employeeTitle}>{employee?.position || 'No Position'}</Text>
            <Text style={styles.employeeId}>ID: {employee?.employeeId || 'N/A'}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 5 }}>
              <Text style={[styles.statusBadge, { backgroundColor: getStatusColor(employee?.status) }]}>
                {employee?.status || 'Unknown'}
              </Text>
            </View>
          </View>
        </View>

        {/* Personal Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Personal Information</Text>
          <View style={styles.twoColumn}>
            <View style={styles.column}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Full Name:</Text>
                <Text style={styles.infoValue}>{employee?.firstName || ''} {employee?.lastName || ''}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Email:</Text>
                <Text style={styles.infoValue}>{employee?.email || 'N/A'}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Phone:</Text>
                <Text style={styles.infoValue}>{employee?.phone || 'N/A'}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Date of Birth:</Text>
                <Text style={styles.infoValue}>{formatDate(employee?.dateOfBirth)}</Text>
              </View>
            </View>
            <View style={styles.column}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Gender:</Text>
                <Text style={styles.infoValue}>{employee?.gender || 'N/A'}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Marital Status:</Text>
                <Text style={styles.infoValue}>{employee?.maritalStatus || 'N/A'}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Nationality:</Text>
                <Text style={styles.infoValue}>{employee?.nationality || 'N/A'}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Employment Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Employment Information</Text>
          <View style={styles.twoColumn}>
            <View style={styles.column}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Employee ID:</Text>
                <Text style={styles.infoValue}>{employee?.employeeId || 'N/A'}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Position:</Text>
                <Text style={styles.infoValue}>{employee?.position || 'N/A'}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Job Title:</Text>
                <Text style={styles.infoValue}>{employee?.jobTitle || 'N/A'}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Department:</Text>
                <Text style={styles.infoValue}>{employee?.department || 'N/A'}</Text>
              </View>
            </View>
            <View style={styles.column}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Employment Type:</Text>
                <Text style={styles.infoValue}>{employee?.employmentType || 'N/A'}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Status:</Text>
                <Text style={styles.infoValue}>{employee?.status || 'N/A'}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Hire Date:</Text>
                <Text style={styles.infoValue}>{formatDate(employee?.hireDate)}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Company:</Text>
                <Text style={styles.infoValue}>{employee?.company?.name || company?.name || 'N/A'}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Address Information */}
        {employee?.address && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Address Information</Text>
            <View style={styles.twoColumn}>
              <View style={styles.column}>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Street:</Text>
                  <Text style={styles.infoValue}>{employee.address.street || 'N/A'}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>City:</Text>
                  <Text style={styles.infoValue}>{employee.address.city || 'N/A'}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>State:</Text>
                  <Text style={styles.infoValue}>{employee.address.state || 'N/A'}</Text>
                </View>
              </View>
              <View style={styles.column}>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Zip Code:</Text>
                  <Text style={styles.infoValue}>{employee.address.zipCode || 'N/A'}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Country:</Text>
                  <Text style={styles.infoValue}>{employee.address.country || 'N/A'}</Text>
                </View>
              </View>
            </View>
          </View>
        )}

        {/* Emergency Contact */}
        {employee?.emergencyContact && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Emergency Contact</Text>
            <View style={styles.twoColumn}>
              <View style={styles.column}>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Name:</Text>
                  <Text style={styles.infoValue}>{employee.emergencyContact.name || 'N/A'}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Relationship:</Text>
                  <Text style={styles.infoValue}>{employee.emergencyContact.relationship || 'N/A'}</Text>
                </View>
              </View>
              <View style={styles.column}>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Phone:</Text>
                  <Text style={styles.infoValue}>{employee.emergencyContact.phone || 'N/A'}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Email:</Text>
                  <Text style={styles.infoValue}>{employee.emergencyContact.email || 'N/A'}</Text>
                </View>
              </View>
            </View>
          </View>
        )}

        {/* Skills and Education */}
        {(employee?.skills || employee?.education || employee?.languages || employee?.certifications) && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Skills & Education</Text>
            {employee?.skills && (
              <View style={{ marginBottom: 10 }}>
                <Text style={[styles.infoLabel, { marginBottom: 5 }]}>Skills:</Text>
                <View style={styles.skillsList}>
                  {formatSkills(employee.skills).map((skill, index) => (
                    <Text key={index} style={styles.skillTag}>{skill}</Text>
                  ))}
                </View>
              </View>
            )}
            {employee?.education && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Education:</Text>
                <Text style={styles.infoValue}>{String(employee.education || '')}</Text>
              </View>
            )}
            {employee?.languages && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Languages:</Text>
                <Text style={styles.infoValue}>{String(employee.languages || '')}</Text>
              </View>
            )}
            {employee?.certifications && employee.certifications.length > 0 && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Certifications:</Text>
                <Text style={styles.infoValue}>
                  {Array.isArray(employee.certifications) ? 
                    employee.certifications.map(cert => {
                      if (typeof cert === 'object' && cert.name) return cert.name;
                      return String(cert || '');
                    }).filter(cert => cert.trim() !== '').join(', ') : 
                    String(employee.certifications || '')
                  }
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            {company?.name || 'HR Management System'} • Employee Profile • Generated on {new Date().toLocaleDateString()}
          </Text>
          <Text style={styles.pageNumber} render={({ pageNumber, totalPages }) => (
            `Page ${pageNumber} of ${totalPages}`
          )} />
        </View>
      </Page>
    </Document>
  );
};

export default EmployeeProfilePDF;
