import { environment } from 'src/environments/environment';
import { UserRole } from '../shared/auth.roles';

const adminRoot = environment.adminRoot;

export interface IMenuItem {
  id?: string;
  icon?: string;
  label: string;
  menu: string;
  to: string;
  newWindow?: boolean;
  subs?: IMenuItem[];
  roles?: UserRole[];
  formMasterID?: any;
}

const getMenu = () => {
  let data1;
  let data2: any = localStorage.getItem('usertype');

  if (data2 == 2) {
    const data: IMenuItem[] = [
      {
        icon: '',
        label: 'menu.dashboards',
        menu: 'VisitPurpose',
        to: `${adminRoot}/dashboards/default`,
      },
      {
        icon: '',
        label: 'Admin Menu',
        menu: 'Company',
        to: `${adminRoot}/superadminmenus`,
        // roles: [UserRole.Admin],
      },
    ];
    data1 = data;
  }
  if (data2 == 3) {
    const data: IMenuItem[] = [
      {
        icon: '',
        label: 'menu.dashboards',
        menu: 'VisitPurpose',
        to: `${adminRoot}/dashboards/default`,
      },
      {
        icon: '',
        label: 'Company',
        menu: 'Company',
        to: `${adminRoot}/masters/company_master`,
        // roles: [UserRole.Admin],
      },
    ];
    data1 = data;
  }

  if (data2 != 2 && data2 != 3) {
    const data: IMenuItem[] = [
      {
        icon: 'assets/menuIcons/homeIcon.svg',
        label: 'Home',
        menu: 'Home',
        to: `${adminRoot}/dashboards/analytics`,
      },
      {
        icon: 'assets/menuIcons/meIcon.svg',
        label: 'Me',
        menu: 'Me',
        to: `${adminRoot}/me`,
      },
      {
        icon: 'assets/menuIcons/taskIcon.svg',
        label: 'Task',
        menu: 'Task',
        to: `${adminRoot}/tasks`,
      },

      {
        icon: 'assets/menuIcons/masterIcon.svg',
        label: 'Master',
        menu: 'Master',
        to: `${adminRoot}/masters`,
        subs: [
          {
            icon: 'iconsminds-notepad',
            label: 'Master',
            menu: 'Master',
            to: `${adminRoot}/masters/master`,
          },
          {
            label: 'Company',
            to: `${adminRoot}/masters/company_master`,
            icon: 'iconsminds-embassy',
            menu: 'Company',
          },
          {
            label: 'Branch',
            to: `${adminRoot}/masters/branch`,
            icon: 'iconsminds-chrysler-building',
            menu: 'Branch',
          },
          {
            label: 'Department',
            to: `${adminRoot}/masters/department`,
            icon: 'iconsminds-management',
            menu: 'Department',
          },
          {
            label: 'Designation',
            to: `${adminRoot}/masters/designation`,
            icon: 'iconsminds-engineering',
            menu: 'Designation',
          },
          {
            label: 'Division',
            to: `${adminRoot}/masters/division`,
            icon: 'iconsminds-engineering',
            menu: 'Division',
          },
          {
            label: 'Working Area',
            to: `${adminRoot}/masters/working_area`,
            icon: 'iconsminds-engineering',
            menu: 'WorkingArea',
          },
          {
            label: 'Working Location',
            to: `${adminRoot}/masters/workingLocation`,
            icon: 'iconsminds-shop-4',
            menu: 'WorkingLocation',
          },
          {
            label: 'Hr Leave Types',
            to: `${adminRoot}/masters/leavetypes`,
            icon: 'iconsminds-shop-4',
            menu: 'Leave Types',
          },
          {
            label: 'Joining Document Type',
            to: `${adminRoot}/masters/joiningDocumentType`,
            icon: 'iconsminds-shop-4',
            menu: 'JoiningDocumentType',
          },
          {
            label: 'Designation Wise Document',
            to: `${adminRoot}/masters/designationWiseDocument`,
            icon: 'iconsminds-shop-4',
            menu: 'DesignationWiseDocument',
          },
          {
            label: 'Project',
            to: `${adminRoot}/masters/project`,
            icon: 'iconsminds-shop-4',
            menu: 'ProjectMaster',
          },
          {
            label: 'Attendance Correction Reason',
            to: `${adminRoot}/masters/attendaceCorrectionReason`,
            icon: 'iconsminds-shop-4',
            menu: 'AttendanceCorrectionReason',
          },
          {
            label: 'Bank Statement Format',
            to: `${adminRoot}/masters/bankStatementFormat`,
            icon: 'iconsminds-shop-4',
            menu: 'BankStatementFormat',
          },
          {
            label: 'Site',
            to: `${adminRoot}/masters/site`,
            icon: 'iconsminds-chrysler-building',
            menu: 'siteMaster',
          },
          {
            label: 'Employee Master',
            icon: 'iconsminds-male-2',
            to: `${adminRoot}/masters/employee`,
            menu: 'EmployeeMaster',
          },
          {
            label: 'Profile Photo Lock Unlock',
            icon: 'iconsminds-male-2',
            to: `${adminRoot}/masters/Profile_photo_lockunlock`,
            menu: 'EmployeeMaster',
          },
          {
            label: ' IP Whitelisting ',
            icon: 'iconsminds-male-2',
            to: `${adminRoot}/masters/userIp`,
            menu: 'IPWhitelisting',
          },
          {
            icon: 'simple-icon-grid',
            label: 'Employee Leave Policy',
            menu: 'EmployeeLeavePolicy',
            to: `${adminRoot}/masters/employee_leave_policy`,
          },
          {
            label: 'Attendance Policy',
            icon: 'iconsminds-notepad',
            to: `${adminRoot}/masters/attendance_policy`,
            menu: 'AttendancePolicy',
          },
          {
            label: 'LateCome EarlyGo Policy',
            icon: 'iconsminds-notepad',
            to: `${adminRoot}/masters/lateComeEarlyGo`,
            menu: 'LateInEarlygoPolicy',
          },
          {
            label: 'Salary Policy',
            icon: 'iconsminds-notepad',
            to: `${adminRoot}/masters/salary_policy`,
            menu: 'SalaryPolicy',
          },
          {
            label: 'Salary Grade',
            icon: 'iconsminds-network',
            to: `${adminRoot}/masters/grade`,
            menu: 'Grade',
          },
          {
            label: 'Shift',
            icon: 'iconsminds-fog-day',
            to: `${adminRoot}/masters/shift`,
            menu: 'Shift',
          },
          {
            label: 'Food Allowance Policy',
            to: `${adminRoot}/masters/foodAllowancePolicy`,
            icon: 'iconsminds-shop-4',
            menu: 'FoodAllowancePolicy',
          },
          {
            label: 'Attendance Bonus Policy',
            icon: 'iconsminds-male-2',
            to: `${adminRoot}/masters/attendance_bonus_policy`,
            menu: 'AttendanceBonusPolicy',
          },
          {
            label: 'Weekoff Policy',
            icon: 'iconsminds-newspaper',
            to: `${adminRoot}/masters/weekoffpolicy`,
            menu: 'Weekoff',
          },
          {
            label: 'Short Leave Policy',
            icon: 'iconsminds-newspaper',
            to: `${adminRoot}/masters/short_leave_policy`,
            menu: 'ShortLeavePolicy',
          },
          {
            label: 'Holiday Policy',
            icon: 'iconsminds-newspaper',
            to: `${adminRoot}/masters/holidayPolicy`,
            menu: 'Holiday',
          },
          {
            label: 'Bonus Policy',
            icon: 'iconsminds-newspaper',
            to: `${adminRoot}/masters/bonus_policy`,
            menu: 'BonusPolicy',
          },
          {
            label: 'HR Salary Fields',
            icon: 'iconsminds-shop-4',
            to: `${adminRoot}/masters/hr_field_salary`,
            menu: 'SalaryFields',
          },
          {
            label: 'Tracking Employee',
            icon: 'iconsminds-location-2',
            to: `${adminRoot}/masters/employee_tracking`,
            menu: 'TrackingEmployee',
          },
          {
            label: 'Nda Category',
            icon: 'iconsminds-money-bag',
            to: `${adminRoot}/masters/nda_category`,
            menu: 'NdaCategory',
          },
          {
            label: 'Bulk Shift',
            icon: 'iconsminds-money-bag',
            to: `${adminRoot}/masters/bulk_add_shift`,
            menu: 'BulkShift',
          },
          {
            label: 'Bulk Weekoff',
            icon: 'iconsminds-money-bag',
            to: `${adminRoot}/masters/bulk_add_weekoff`,
            menu: 'BulkWeekoff',
          },
          {
            label: 'Bulk Holiday',
            icon: 'iconsminds-money-bag',
            to: `${adminRoot}/masters/bulk_add_holiday`,
            menu: 'BulkHoliday',
          },
          {
            label: 'Bulk Attendance Policy',
            icon: 'iconsminds-money-bag',
            to: `${adminRoot}/masters/bulk__attendance__policy`,
            menu: 'BulkAttendancePolicy',
          },
          {
            label: 'Bulk LateIn EarlyGo Policy',
            icon: 'iconsminds-money-bag',
            to: `${adminRoot}/masters/bulk__lateinearlygo__policy`,
            menu: 'BulkLateInEarlygoPolicy',
          },
          {
            label: 'Bulk Salary Policy',
            icon: 'iconsminds-money-bag',
            to: `${adminRoot}/masters/bulk__salary__policy`,
            menu: 'BulkSalaryPolicy',
          },
          {
            label: 'Bulk Working Location',
            icon: 'iconsminds-money-bag',
            to: `${adminRoot}/masters/bulk_addworkingLocation`,
            menu: 'BulkWorkingLocation',
          },
          {
            label: 'Bulk Employee Division',
            to: `${adminRoot}/masters/bulk_addEmployeeDivision`,
            icon: 'iconsminds-engineering',
            menu: 'AddBulkEmployeeDivision',
          },
          {
            label: 'Bulk Employee Working Area',
            to: `${adminRoot}/masters/bulk_addEmployeeWorkingArea`,
            icon: 'iconsminds-engineering',
            menu: 'AddBulkEmployeeWorkingArea',
          },
          {
            label: 'Bulk Attendance Bonus Policy',
            to: `${adminRoot}/masters/bulk_attendanceBonus_policy`,
            icon: 'iconsminds-engineering',
            menu: 'BulkAttendanceBonusPolicy',
          },
          {
            label: 'Bulk Employee Food Allowance Policy',
            to: `${adminRoot}/masters/bulk_addEmployee_foodAllowancePolicy`,
            icon: 'iconsminds-engineering',
            menu: 'BulkFoodAllowancePolicy',
          },
          {
            label: 'Bulk Employee Leave Policy',
            icon: 'iconsminds-money-bag',
            to: `${adminRoot}/masters/bulk_addEmpLeavePolicy`,
            menu: 'BulkLeavePolicy',
          },
          {
            label: 'Bulk Short Leave Policy',
            icon: 'iconsminds-newspaper',
            to: `${adminRoot}/masters/bulk-short-leave-policy`,
            menu: 'BulkShortLeavePolicy',
          },
          {
            label: 'Bulk Employee Skill Category',
            icon: 'iconsminds-money-bag',
            to: `${adminRoot}/masters/bulk_employee_skill_category`,
            menu: 'BulkEmployeeSkillCategory',
          },
          {
            label: 'Bulk Employee Bonus Policy',
            icon: 'iconsminds-newspaper',
            to: `${adminRoot}/masters/bulk_employee_bonus_policy`,
            menu: 'BulkAddEmployeeBonusPolicy',
          },
          {
            label: 'Bulk Assign Project',
            icon: 'iconsminds-money-bag',
            to: `${adminRoot}/masters/bulk_addProject`,
            menu: 'BulkAssignProject',
          },
          {
            label: 'HR ToolKit',
            icon: 'iconsminds-male-2',
            to: `${adminRoot}/masters/toolkit`,
            menu: 'HrToolkit',
          },
          {
            label: 'Clearance And Exit Process',
            icon: 'iconsminds-male-2',
            to: `${adminRoot}/masters/clearance-and-exit`,
            menu: 'ResignationProcess',
          },
          {
            label: 'Incentive Type',
            icon: 'iconsminds-male-2',
            to: `${adminRoot}/masters/list-incentivetype`,
            menu: 'Incentive',
          },
          {
            label: 'Contractor',
            icon: 'iconsminds-male-2',
            to: `${adminRoot}/masters/cotractor`,
            menu: 'Contractor',
          },
          {
            label: 'Contractor Service Charge',
            icon: 'iconsminds-male-2',
            to: `${adminRoot}/masters/service_charge`,
            menu: 'ContractorServiceCharge',
          },
          {
            menu: 'ExpenseCategory',
            icon: 'iconsminds-increase-inedit',
            to: `${adminRoot}/masters/expense_category`,
            label: 'Expense Category',
          },
          {
            menu: 'ExpenseHead',
            icon: 'iconsminds-male-2',
            to: `${adminRoot}/masters/expense_head`,
            label: 'Expense Head',
          },
          {
            menu: 'OfficeExpenseCategory',
            icon: 'iconsminds-male-2',
            to: `${adminRoot}/masters/officeExpenseCategory`,
            label: 'Office Expense Category',
          },
          {
            menu: 'OfficeExpenseHead',
            icon: 'iconsminds-male-2',
            to: `${adminRoot}/masters/officeExpenseHead`,
            label: 'Office Expense Head',
          },
          {
            menu: 'DepositCategory',
            icon: 'iconsminds-male-2',
            to: `${adminRoot}/masters/depositCategory`,
            label: 'Deposit Category',
          },
          {
            menu: 'Penalty',
            icon: 'iconsminds-euro',
            to: `${adminRoot}/masters/penalty`,
            label: 'Penalty',
          },
          {
            menu: 'VisitCustomizeField',
            to: `${adminRoot}/masters/visit_field_customize`,
            icon: 'iconsminds-decrase-inedit',
            label: 'Visit Customize Field',
          },
          {
            menu: 'VisitCustomizeField',
            to: `${adminRoot}/masters/visit_purpose`,
            icon: 'iconsminds-decrase-inedit',
            label: 'Visit Purpose Master',
          },
          {
            menu: 'VisitReportMaster',
            to: `${adminRoot}/masters/visit_report_master`,
            icon: 'iconsminds-fax',
            label: 'Visit Report Master',
          },
          {
            menu: 'VisitReportCustomizeField',
            to: `${adminRoot}/masters/visit_report_customize`,
            icon: 'iconsminds-male',
            label: 'Visit Report Customize',
          },
          {
            menu: 'Product',
            to: `${adminRoot}/masters/product`,
            icon: 'iconsminds-basket-coins',
            label: 'Product',
          },
          {
            menu: 'Customer',
            to: `${adminRoot}/masters/customer`,
            icon: 'iconsminds-business-man',
            label: 'Customer',
          },
          {
            menu: 'AssetCategory',
            icon: 'iconsminds-headphones',
            to: `${adminRoot}/masters/asset_category`,
            label: ' Asset Category',
          },
          {
            menu: 'AssetMaster',
            icon: 'iconsminds-headphones',
            to: `${adminRoot}/masters/assetMaster`,
            label: 'Asset Master',
          },
          {
            menu: 'MeetingLocation',
            icon: 'iconsminds-building',
            to: `${adminRoot}/masters/meetingPlace`,
            label: 'Meeting Location',
          },
          {
            menu: 'Visitors',
            icon: 'iconsminds-business-man',
            to: `${adminRoot}/masters/visitor`,
            label: 'Visitors',
          },
          {
            menu: 'TaskStages',
            icon: 'iconsminds-books',
            to: `${adminRoot}/tasks/task_stages`,
            label: 'Task Stages',
          },
          {
            label: 'Job Role Type',
            to: `${adminRoot}/masters/jobRoleClassification`,
            icon: 'iconsminds-shop-4',
            menu: 'JobRoleType',
          },
        ],
      },

      {
        icon: 'assets/menuIcons/visitIcon.svg',
        label: 'Visit',
        menu: 'VisitMain',
        to: `${adminRoot}/visits`,
      },
      {
        icon: 'assets/menuIcons/myTeamIcon.svg',
        label: 'My Team',
        menu: 'MyTeam',
        to: `${adminRoot}/myteam`,
      },
      {
        icon: 'assets/menuIcons/financeIcon.svg',
        label: 'My Finances',
        menu: 'MyFinances',
        to: `${adminRoot}/finances`,
      },

      {
        icon: 'assets/menuIcons/orgIcon.svg',
        label: 'Org',
        menu: 'Org',
        to: `${adminRoot}/orgs`,
      },
      {
        icon: 'assets/menuIcons/attendanceIcon.svg',
        label: 'Attendance',
        menu: 'AttendanceMain',
        to: `${adminRoot}/attendances`,
      },
      {
        icon: 'assets/menuIcons/assetIcon.svg',
        label: 'Asset',
        menu: 'AssetMaster',
        to: `${adminRoot}/assets`,
      },
      {
        icon: 'assets/menuIcons/payrollIcon.svg',
        label: 'Payroll',
        menu: 'Payroll',
        to: `${adminRoot}/payrolls`,
      },
      {
        icon: 'assets/menuIcons/overtimeIcon.svg',
        label: 'Overtime',
        menu: 'Overtime',
        to: `${adminRoot}/overtimes`,
      },
      {
        icon: 'assets/menuIcons/preBoardingIcon.svg',
        label: 'Pre-Boarding',
        menu: 'PreBoarding',
        to: `${adminRoot}/preboardings`,
      },

      {
        icon: 'assets/menuIcons/offBoardingIcon.svg',
        label: 'Off-Boarding',
        menu: 'Offboarding',
        to: `${adminRoot}/offboardings`,
      },

      {
        icon: 'assets/menuIcons/reportIcon.svg',
        label: 'Report',
        menu: 'Report',
        to: `${adminRoot}/reports`,
      },
      {
        icon: 'assets/menuIcons/govtReportsIcon.svg',
        label: 'Govt. Report',
        menu: 'GovernmentReport',
        to: `${adminRoot}/govtreports`,
      },

      {
        icon: 'assets/menuIcons/gatepassIcon.svg',
        label: 'Gate Pass',
        menu: 'GatePass',
        to: `${adminRoot}/gatepasses`,
      },

      {
        icon: 'assets/menuIcons/skillsetsIcon.svg',
        label: 'Skillsets',
        menu: 'SkillSets',
        to: `${adminRoot}/skillsets`,
      },
      {
        icon: 'assets/menuIcons/helpIcon.svg',
        label: 'Help Desk',
        menu: 'HelpDesk',
        to: `${adminRoot}/tickets`,
      },
      {
        icon: 'assets/menuIcons/checklistIcon.svg',
        label: 'CheckList',
        menu: 'CheckList',
        to: `${adminRoot}/checklists`,
      },
      {
        icon: 'assets/menuIcons/pmsIcon.svg',
        label: 'PMS',
        menu: 'PMS',
        to: `${adminRoot}/pms`,
      },
      {
        icon: 'assets/menuIcons/utilityIcon.svg',
        label: 'Utility',
        menu: 'Utility',
        to: `${adminRoot}/utilitys`,
      },
      {
        icon: 'assets/menuIcons/moodTrackerIcon.svg',
        label: 'MoodTracker',
        menu: 'MoodTracker',
        to: `${adminRoot}/moodTrackers`,
      },
      {
        icon: 'assets/menuIcons/incomeTaxIcon.svg',
        label: 'Income Tax',
        menu: 'IncomeTax',
        to: `${adminRoot}/incometax`,
      },
      {
        icon: 'assets/menuIcons/empGatepassIcon.svg',
        label: 'Employee GatePass',
        menu: 'EmployeeGatepass',
        to: `${adminRoot}/employeegatepasses`,
      },

    ];
    data1 = data;

    return data1;
  }
}

export default getMenu;
