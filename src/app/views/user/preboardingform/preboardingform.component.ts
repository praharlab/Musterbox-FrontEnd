import { Component, ViewChild, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { NgForm } from '@angular/forms';
import { AppNotificationService, NotificationType } from 'src/app/services/app-notification.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from 'src/app/services/api.service';
import { ConstantService } from 'src/app/services/constant.service';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { environment } from 'src/environments/environment';
import { NgxSignaturePadComponent } from 'src/app/components/signature-pad/ngx-signature-pad.module';
import { labelUtils } from 'src/app/constants/labelUtils';

@Component({
    selector: 'app-preboardingform',
    templateUrl: './preboardingform.component.html',
    styleUrls: ['./preboardingform.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class PreboardingformComponent implements OnInit {
  @ViewChild('sign')
  signaturePadElement: NgxSignaturePadComponent;
  signatureData: string;

  allkey: string[];
  allvalue: unknown[];
  company: any;
  format: string;
  file: any;
  url: any;
  alldesignation: any;
  urls: any = [];
  base64textString: string;
  tempLabel: any;
  showForm1: boolean = false;
  allBranch: any;
  postingBranchID: number | null = null;
  postingDesignationID: number | null = null;
  apiURL = environment.apiUrl;
  sign: { preboardingFormCustomizeID: any; value: string };
  showCountryCodeSelected: boolean = labelUtils.showCountryCodeSelected
  selectedCountryCode: any = null
  linkError = '';
  private secretKey: string | null = null;
  private jobApplicationID: number | null = null;
  private readonly invalidLinkMessage =
    'This preboarding link is invalid, expired, or not associated with this application. Please contact the recruiter for a new link.';
  constructor(
    private spinner: NgxUiLoaderService,
    private router: Router,
    private notifications: AppNotificationService,
    private api: ApiService,
    private constant: ConstantService,
    public activatedRoute: ActivatedRoute,
  ) { }
  @ViewChild('addpreboarding') addpreboarding: NgForm;
  values: any = [];
  mytime: Date = new Date();
  valueshow: boolean;
  isdisabled = false;
  field: any = [];
  allcustomer: any;
  empList: any;
  selected: any = [];
  getallvisitpurpose: any;
  product: any;
  temp: any;
  temp1: any;
  fields1: any = [];
  company1: any;
  showForm: boolean = true;
  imgShow: boolean = false;
  companyData: any;
  countryData: any = [];

  
  ngOnInit(): void {
    const secretKey = this.activatedRoute.snapshot.paramMap.get('id');
    const jobApplicationID = this.activatedRoute.snapshot.queryParamMap.get('jobApplicationID');
    const parsedJobApplicationID = Number(jobApplicationID);
    if (
      !secretKey ||
      !jobApplicationID ||
      !/^[1-9]\d*$/.test(jobApplicationID) ||
      !Number.isSafeInteger(parsedJobApplicationID) ||
      parsedJobApplicationID < 1
    ) {
      this.showInvalidLink();
      return;
    }

    this.secretKey = secretKey;
    this.jobApplicationID = parsedJobApplicationID;
    this.getcustomizefield();
    if (this.showCountryCodeSelected) {
      this.selectedCountryCode = 103 //Default Selected India for SalaryPatra
    }
  }
  getcustomizefield() {
    if (!this.secretKey || !this.jobApplicationID) {
      this.showInvalidLink();
      return;
    }
    this.spinner.start();
    this.api
      .callApi(
        this.constant.GETPREBOARDINGCUSTOMIZEBYSECRECTKEY,
        {
          secretKey: this.secretKey,
          jobApplicationID: this.jobApplicationID,
        },
        'POST',
        true,
        false,
        true,
      )
      .subscribe((res: any) => {
        const branch = Array.isArray(res?.branch) && res.branch.length === 1
          ? res.branch[0]
          : null;
        const designation =
          Array.isArray(res?.designation) && res.designation.length === 1
            ? res.designation[0]
            : null;
        const branchID = Number(branch?.branchMasterID);
        const designationID = Number(designation?.designationId);
        if (
          res?.status === 200 &&
          Array.isArray(res.data) &&
          branch &&
          designation &&
          Number.isSafeInteger(branchID) &&
          branchID > 0 &&
          Number.isSafeInteger(designationID) &&
          designationID > 0 &&
          res.companyData &&
          Number.isInteger(Number(res.companyData?.companyMasterID)) &&
          Number(res.companyData.companyMasterID) > 0
        ) {
          this.showForm1 = true;
          this.field = res.data;
          this.companyData = res.companyData;
          if (res.companyData.companyLogo) {
            this.validateCompanyLogo(res.companyData.companyLogo)
          }

          for (let i = 0; i < this.field.length; i++) {
            if (this.field[i].inputType == 'title') {
              // this.temp = this.field[i]
              // this.temp.fieldLabel = '*'

              if (this.fields1.length % 2 == 0) {
                this.temp = {
                  fieldLabel: ' ',
                  inputType: 'title',
                  isRequired: '',
                };
                this.fields1.push(this.field[i]);
                this.fields1.push(this.temp);
              } else {
                this.temp = {
                  fieldLabel: ' ',
                  inputType: 'title',
                  isRequired: '',
                };
                this.temp1 = {
                  fieldLabel: ' ',
                  inputType: 'title',
                  isRequired: '',
                };
                this.fields1.push(this.temp);
                this.fields1.push(this.field[i]);
                this.fields1.push(this.temp1);
              }
            } else {
              this.fields1.push(this.field[i]);
            }
          }
          this.alldesignation = res.designation;
          this.allBranch = res.branch;
          this.postingDesignationID = designationID;
          this.postingBranchID = branchID;
          this.company1 = res.companyData;
          this.spinner.stop();
          this.getallcountry();
        } else {
          this.showInvalidLink();
        }
      }, () => {
        this.showInvalidLink();
      });
  }
  getallcountry() {
    let body = {
      page: '',
      limit: '',
    };
    this.spinner.start();
    this.api
      .callApi(this.constant.GETCOUNTRYDATA, body, 'POST', true, false, false)
      .subscribe((res: any) => {
        if (res.status == 200) {
          this.countryData = res.data;
          this.spinner.stop();
        }
      });
  }
  selectAllForDropdownItems(items: any[]) {
    let allSelect = (items) => {
      items.forEach((element) => {
        element['selectedAllGroup'] = 'selectedAllGroup';
      });
    };

    allSelect(items);
  }


  onSubmit() {

    if (
      !this.secretKey ||
      !this.jobApplicationID ||
      !this.postingBranchID ||
      !this.postingDesignationID
    ) {
      this.showInvalidLink();
      return;
    }

    if (!this.addpreboarding.valid) {
      return;
    }

    if (this.urls) {
      for (const file of this.urls) {
        if (file.format !== 'image' && file.format !== 'pdf') {
          this.notifications.create(
            'Error',
            `Please upload a file in either image or PDF format for ${file.fieldLabel}.`,
            NotificationType.Bare,
            {
              theClass: 'outline primary',
              timeOut: 4000,
              showProgressBar: false,
            },
          );
          return;
        } else if (file.size > 1000) {
          this.notifications.create(
            'Error',
            `The file size for ${file.fieldLabel.slice(
              0,
              70,
            )} exceeds 1 MB. Please choose a smaller file.`,
            NotificationType.Bare,
            {
              theClass: 'outline primary',
              timeOut: 4000,
              showProgressBar: false,
            },
          );
          return;
        }
      }
    }

    let customfieldvalue = [];
    let allKeys = Object.keys(this.addpreboarding.value);

    let allValues = Object.values(this.addpreboarding.value);

    for (const url of this.urls) {
      if (
        !customfieldvalue.some(
          (item) => item.preboardingFormCustomizeID === url.preboardingFormCustomizeID,
        )
      ) {
        customfieldvalue.push(url);
      }
    }

    // Adding values from this.addpreboarding.value to customfieldvalue
    for (let i = 0; i < this.field.length; i++) {
      if (this.field[i].inputType === 'pdf' || this.field[i].inputType === 'image') {
        continue;
      } else if (this.field[i].inputType === 'signature') {
        if (!this.signatureData && this.field[i].isRequired) {
          return this.notifications.create(
            'Error',
            'Confirm Signature First',
            NotificationType.Bare,
            {
              theClass: 'outline primary',
              timeOut: 3000,
              showProgressBar: false,
            },
          );
        } else if (this.signatureData) {
          customfieldvalue.push({
            preboardingFormCustomizeID: this.field.find((f) => f.inputType === 'signature')
              .preboardingFormCustomizeID,
            value: this.signatureData,
            format: 'base64 ',
            fieldLabel: 'signature',
          });
        }
      } else {
        for (let j = 0; j < allKeys.length; j++) {
          if (this.field[i].fieldLabel === allKeys[j]) {
            let storeCustomField = {
              preboardingFormCustomizeID: this.field[i].preboardingFormCustomizeID,
              value: allValues[j],
            };
            customfieldvalue.push(storeCustomField);
          }
        }

      }

    }

    let finalBody = customfieldvalue.map((item) => ({
      preboardingFormCustomizeID: item.preboardingFormCustomizeID,
      value: item.value,
    }));

    let body = {
      secretKey: this.secretKey,
      jobApplicationID: this.jobApplicationID,
      firstName: this.addpreboarding.value.firstName,
      middleName: this.addpreboarding.value.middleName,
      lastName: this.addpreboarding.value.lastName,
      userNumber: this.addpreboarding.value.userNumber,
      dob: this.addpreboarding.value.dob,
      designationID: this.postingDesignationID,
      branchMasterID: this.postingBranchID,
      email: this.addpreboarding.value.email,
      address: this.addpreboarding.value.address,
      preboardingstatus: 'Screening',
      companyMasterID: this.company1.companyMasterID,
      nestedBody: finalBody,
      userNumberCountryMasterID: this.addpreboarding.value.userNumberCountryMasterID
    };

    this.api.callApi(this.constant.CREATEPREBOARDING, body, 'POST', true, false, true).subscribe(
      (res: any) => {
        if (res.status === 200) {
          this.notifications.create('Done', res.message, NotificationType.Bare, {
            theClass: 'outline primary',
            timeOut: 3000,
            showProgressBar: true,
          });
          setTimeout(() => {
            this.addpreboarding.resetForm();
            this.showForm = false;
            this.spinner.stop();
          }, 3000);
        } else {
          if (res.status === 401 || res.status === 403) {
            this.showInvalidLink();
          } else {
            this.showSubmissionError();
          }
        }
      },
      (err) => {
        if (err?.status === 401 || err?.status === 403) {
          this.showInvalidLink();
        } else {
          this.showSubmissionError();
        }
      },
    );
  }

  private showInvalidLink(): void {
    this.linkError = this.invalidLinkMessage;
    this.showForm = false;
    this.showForm1 = false;
    this.spinner.stop();
  }

  private showSubmissionError(): void {
    this.notifications.create(
      'Error',
      'Unable to submit the preboarding form. Please try again or contact the recruiter.',
      NotificationType.Bare,
      {
        theClass: 'outline primary',
        timeOut: 3000,
        showProgressBar: false,
      },
    );
    this.spinner.stop();
  }

  onSelectFile(event: any, id: any, fieldLabel: any) {
    this.file = event.target.files && event.target.files[0];

    const size = event.target.files[0].size / 1024;
    if (size > 1000) {
      this.notifications.create(
        'Error',
        `The file size for ${fieldLabel.slice(0, 70)} exceeds 1 MB. Please choose a smaller file.`,
        NotificationType.Bare,
        {
          theClass: 'outline primary',
          timeOut: 3000,
          showProgressBar: false,
        },
      );
    }

    if (this.file) {
      var reader = new FileReader();
      reader.readAsDataURL(this.file);

      if (this.file.type.indexOf('image') > -1) {
        this.format = 'image';
      } else if (this.file.type === 'application/pdf') {
        this.format = 'pdf';
      }

      reader.onload = (event) => {
        let url = {
          preboardingFormCustomizeID: id,
          value: (<FileReader>event.target).result,
          fieldLabel: fieldLabel,
          format: this.format,
          size: size,
        };

        let foundIndex = -1;
        this.urls.forEach((u, index) => {
          if (u.preboardingFormCustomizeID === url.preboardingFormCustomizeID) {
            foundIndex = index;
            return;
          }
        });

        if (foundIndex !== -1) {
          // If the ID is found, replace it with the new object
          this.urls[foundIndex] = url;
        } else {
          // If the ID is not found, add the new object to the array
          this.urls.push(url);
        }
      };
    }
  }

  getImage(preboardingFormCustomizeID: string) {
    const signaturePad = this.signaturePadElement.toDataURL();
    this.signatureData = signaturePad;
  }

  validateCompanyLogo(companyLogo: string) {
    const img = new Image();
    img.src = this.apiURL + 'uploads/company/logo/' + companyLogo;
    if (img.complete) {
      this.imgShow = true;
    } else {
      img.onload = () => {
        this.imgShow = true;
      };

      img.onerror = () => {
        this.imgShow = false;
      };
    }
  }
}
