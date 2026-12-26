import { MasterComponent } from './master.component';

describe('MasterComponent menu visibility', () => {
  function createComponent(): MasterComponent {
    const component = Object.create(MasterComponent.prototype) as MasterComponent;
    component.formdata = [];
    component.OrgArray = [];
    component.PayrollArray = [];
    component.MyFinancesArray = [];
    component.VisitMainArray = [];
    component.AssetMasterArray = [];
    component.GatePassArray = [];
    component.TaskStagesArray = [];
    component.jobArray = [];
    return component;
  }

  it('shows a section when a permitted child exists without its category permission', () => {
    const component = createComponent();
    component.formdata = ['Department'];
    component.OrgArray = [{ menu: 'Department' }];

    expect(component.hasVisibleSections).toBeTrue();
    expect(component.hasAnyPermission(component.OrgArray)).toBeTrue();
  });

  it('does not show a section when only its category permission exists', () => {
    const component = createComponent();
    component.formdata = ['Org'];
    component.OrgArray = [{ menu: 'Department' }];

    expect(component.hasVisibleSections).toBeFalse();
  });
});
