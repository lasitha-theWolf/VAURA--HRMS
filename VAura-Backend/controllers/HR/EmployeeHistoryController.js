const PromotionHistory = require('../../models/PromotionHistoryModel');
const SalaryRevisionHistory = require('../../models/SalaryRevisionHistoryModel');
const Resignation = require('../../models/ResignationModel');
const Employee = require('../../models/EmployeeModel');

// ==================== PROMOTION HISTORY ====================

// Get promotion history for an employee
const getPromotionHistory = async (req, res) => {
  try {
    const { employeeId } = req.params;
    
    const promotions = await PromotionHistory.getByEmployee(employeeId);
    
    res.json({
      success: true,
      data: promotions
    });
  } catch (error) {
    console.error('Error fetching promotion history:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch promotion history'
    });
  }
};

// Create promotion record
const createPromotion = async (req, res) => {
  try {
    const { employeeId } = req.params;
    
    // Get company from employee if not provided
    let companyId = req.hr.selectedCompany || req.body.company;
    if (!companyId) {
      const employee = await Employee.findById(employeeId).select('company');
      if (!employee) {
        return res.status(404).json({
          success: false,
          message: 'Employee not found'
        });
      }
      companyId = employee.company;
    }
    
    const promotionData = {
      ...req.body,
      employee: employeeId,
      company: companyId,
      createdBy: req.hr._id,
      approvedBy: req.hr._id
    };

    const promotion = new PromotionHistory(promotionData);
    await promotion.save();

    // Update employee's current position and salary if promotion is approved
    if (promotion.status === 'approved') {
      await Employee.findByIdAndUpdate(employeeId, {
        position: promotion.newPosition,
        department: promotion.newDepartment,
        'currentSalary.baseSalary': promotion.newSalary.baseSalary,
        'currentSalary.currency': promotion.newSalary.currency,
        updatedBy: req.hr._id
      });
    }

    await promotion.populate([
      { path: 'approvedBy', select: 'firstName lastName email' },
      { path: 'createdBy', select: 'firstName lastName email' }
    ]);

    res.status(201).json({
      success: true,
      data: promotion,
      message: 'Promotion record created successfully'
    });
  } catch (error) {
    console.error('Error creating promotion:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create promotion record'
    });
  }
};

// Update promotion record
const updatePromotion = async (req, res) => {
  try {
    const { promotionId } = req.params;
    const updateData = {
      ...req.body,
      updatedBy: req.hr._id
    };

    const promotion = await PromotionHistory.findByIdAndUpdate(
      promotionId,
      updateData,
      { new: true }
    ).populate([
      { path: 'approvedBy', select: 'firstName lastName email' },
      { path: 'createdBy', select: 'firstName lastName email' }
    ]);

    if (!promotion) {
      return res.status(404).json({
        success: false,
        message: 'Promotion record not found'
      });
    }

    // If promotion status changed to approved, update employee's current position and salary
    if (promotion.status === 'approved') {
      await Employee.findByIdAndUpdate(promotion.employee, {
        position: promotion.newPosition,
        department: promotion.newDepartment,
        'currentSalary.baseSalary': promotion.newSalary.baseSalary,
        'currentSalary.currency': promotion.newSalary.currency,
        updatedBy: req.hr._id
      });
    }

    res.json({
      success: true,
      data: promotion,
      message: 'Promotion record updated successfully'
    });
  } catch (error) {
    console.error('Error updating promotion:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update promotion record'
    });
  }
};

// Delete promotion record
const deletePromotion = async (req, res) => {
  try {
    const { promotionId } = req.params;
    
    const promotion = await PromotionHistory.findByIdAndDelete(promotionId);
    
    if (!promotion) {
      return res.status(404).json({
        success: false,
        message: 'Promotion record not found'
      });
    }

    res.json({
      success: true,
      message: 'Promotion record deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting promotion:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete promotion record'
    });
  }
};

// ==================== SALARY REVISION HISTORY ====================

// Get salary revision history for an employee
const getSalaryRevisionHistory = async (req, res) => {
  try {
    const { employeeId } = req.params;
    const { status } = req.query;
    
    const revisions = await SalaryRevisionHistory.getByEmployee(employeeId, status);
    
    res.json({
      success: true,
      data: revisions
    });
  } catch (error) {
    console.error('Error fetching salary revision history:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch salary revision history'
    });
  }
};

// Create salary revision record
const createSalaryRevision = async (req, res) => {
  try {
    const { employeeId } = req.params;
    
    // Get company from employee if not provided
    let companyId = req.hr.selectedCompany || req.body.company;
    if (!companyId) {
      const employee = await Employee.findById(employeeId).select('company');
      if (!employee) {
        return res.status(404).json({
          success: false,
          message: 'Employee not found'
        });
      }
      companyId = employee.company;
    }
    
    const revisionData = {
      ...req.body,
      employee: employeeId,
      company: companyId,
      createdBy: req.hr._id
    };

    const revision = new SalaryRevisionHistory(revisionData);
    await revision.save();

    await revision.populate([
      { path: 'approvalWorkflow.approver', select: 'firstName lastName email' },
      { path: 'budgetDetails.budgetApprover', select: 'firstName lastName email' },
      { path: 'createdBy', select: 'firstName lastName email' }
    ]);

    res.status(201).json({
      success: true,
      data: revision,
      message: 'Salary revision record created successfully'
    });
  } catch (error) {
    console.error('Error creating salary revision:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create salary revision record'
    });
  }
};

// Update salary revision record
const updateSalaryRevision = async (req, res) => {
  try {
    const { revisionId } = req.params;
    const updateData = {
      ...req.body,
      updatedBy: req.hr._id
    };

    const revision = await SalaryRevisionHistory.findByIdAndUpdate(
      revisionId,
      updateData,
      { new: true }
    ).populate([
      { path: 'approvalWorkflow.approver', select: 'firstName lastName email' },
      { path: 'budgetDetails.budgetApprover', select: 'firstName lastName email' },
      { path: 'createdBy', select: 'firstName lastName email' }
    ]);

    if (!revision) {
      return res.status(404).json({
        success: false,
        message: 'Salary revision record not found'
      });
    }

    res.json({
      success: true,
      data: revision,
      message: 'Salary revision record updated successfully'
    });
  } catch (error) {
    console.error('Error updating salary revision:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update salary revision record'
    });
  }
};

// Approve salary revision
const approveSalaryRevision = async (req, res) => {
  try {
    const { revisionId } = req.params;
    const { comments, budgetApproval } = req.body;

    const revision = await SalaryRevisionHistory.findById(revisionId);
    if (!revision) {
      return res.status(404).json({
        success: false,
        message: 'Salary revision record not found'
      });
    }

    await revision.approveBy(req.hr._id, comments, budgetApproval);

    // If revision is fully approved, update the employee's current salary
    if (revision.status === 'approved') {
      await Employee.findByIdAndUpdate(revision.employee, {
        'currentSalary.baseSalary': revision.newSalary.baseSalary,
        'currentSalary.currency': revision.newSalary.currency,
        updatedBy: req.hr._id
      });
    }

    res.json({
      success: true,
      data: revision,
      message: 'Salary revision approved successfully'
    });
  } catch (error) {
    console.error('Error approving salary revision:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to approve salary revision'
    });
  }
};

// Delete salary revision record
const deleteSalaryRevision = async (req, res) => {
  try {
    const { revisionId } = req.params;
    
    const revision = await SalaryRevisionHistory.findByIdAndDelete(revisionId);
    
    if (!revision) {
      return res.status(404).json({
        success: false,
        message: 'Salary revision record not found'
      });
    }

    res.json({
      success: true,
      message: 'Salary revision record deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting salary revision:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete salary revision record'
    });
  }
};

// ==================== RESIGNATION HISTORY ====================

// Get resignation history for an employee
const getResignationHistory = async (req, res) => {
  try {
    const { employeeId } = req.params;
    
    const resignations = await Resignation.getByEmployee(employeeId);
    
    res.json({
      success: true,
      data: resignations
    });
  } catch (error) {
    console.error('Error fetching resignation history:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch resignation history'
    });
  }
};

// Create resignation record
const createResignation = async (req, res) => {
  try {
    const { employeeId } = req.params;
    
    // Get company from employee if not provided
    let companyId = req.hr.selectedCompany || req.body.company;
    if (!companyId) {
      const employee = await Employee.findById(employeeId).select('company');
      if (!employee) {
        return res.status(404).json({
          success: false,
          message: 'Employee not found'
        });
      }
      companyId = employee.company;
    }
    
    const resignationData = {
      ...req.body,
      employee: employeeId,
      company: companyId,
      createdBy: req.hr._id,
      processedBy: req.hr._id
    };

    const resignation = new Resignation(resignationData);
    await resignation.save();

    await resignation.populate([
      { path: 'employeeDetails.reportingManager', select: 'firstName lastName position' },
      { path: 'exitInterview.interviewer', select: 'firstName lastName email' },
      { path: 'handover.handoverTo', select: 'firstName lastName position' },
      { path: 'processedBy', select: 'firstName lastName email' }
    ]);

    res.status(201).json({
      success: true,
      data: resignation,
      message: 'Resignation record created successfully'
    });
  } catch (error) {
    console.error('Error creating resignation:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create resignation record'
    });
  }
};

// Update resignation record
const updateResignation = async (req, res) => {
  try {
    const { resignationId } = req.params;
    const updateData = {
      ...req.body,
      updatedBy: req.hr._id
    };

    const resignation = await Resignation.findByIdAndUpdate(
      resignationId,
      updateData,
      { new: true }
    ).populate([
      { path: 'employeeDetails.reportingManager', select: 'firstName lastName position' },
      { path: 'exitInterview.interviewer', select: 'firstName lastName email' },
      { path: 'handover.handoverTo', select: 'firstName lastName position' },
      { path: 'processedBy', select: 'firstName lastName email' }
    ]);

    if (!resignation) {
      return res.status(404).json({
        success: false,
        message: 'Resignation record not found'
      });
    }

    res.json({
      success: true,
      data: resignation,
      message: 'Resignation record updated successfully'
    });
  } catch (error) {
    console.error('Error updating resignation:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update resignation record'
    });
  }
};

// Accept resignation
const acceptResignation = async (req, res) => {
  try {
    const { resignationId } = req.params;
    const { comments } = req.body;

    const resignation = await Resignation.findById(resignationId);
    if (!resignation) {
      return res.status(404).json({
        success: false,
        message: 'Resignation record not found'
      });
    }

    await resignation.accept(req.hr._id, comments);

    res.json({
      success: true,
      data: resignation,
      message: 'Resignation accepted successfully'
    });
  } catch (error) {
    console.error('Error accepting resignation:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to accept resignation'
    });
  }
};

// Delete resignation record
const deleteResignation = async (req, res) => {
  try {
    const { resignationId } = req.params;
    
    const resignation = await Resignation.findByIdAndDelete(resignationId);
    
    if (!resignation) {
      return res.status(404).json({
        success: false,
        message: 'Resignation record not found'
      });
    }

    res.json({
      success: true,
      message: 'Resignation record deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting resignation:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete resignation record'
    });
  }
};

module.exports = {
  // Promotion History
  getPromotionHistory,
  createPromotion,
  updatePromotion,
  deletePromotion,
  
  // Salary Revision History
  getSalaryRevisionHistory,
  createSalaryRevision,
  updateSalaryRevision,
  approveSalaryRevision,
  deleteSalaryRevision,
  
  // Resignation History
  getResignationHistory,
  createResignation,
  updateResignation,
  acceptResignation,
  deleteResignation
};
