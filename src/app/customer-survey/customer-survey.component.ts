import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ToasterService } from '../core';
import { CustomerSurveyService } from './customer-survey.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-customer-survey',
  templateUrl: './customer-survey.component.html',
  styleUrls: ['./customer-survey.component.scss']
})
export class CustomerSurveyComponent {
  isLoading: boolean = true;
  surveyPending: boolean = true;
  message!: string;
  woNumber!: string | null;
  msn!: string | null;
  comments!: string | null;
  answerArray: any[] = [];
  response: any;

  constructor(
    private toasterService: ToasterService,
    private route: ActivatedRoute,
    private customerSurveyService: CustomerSurveyService,
    private translateService: TranslateService
  ) {
  }

  ngOnInit(): void {
    let uuid = this.route.snapshot.paramMap.get('uuid');
    this.loadSurveyData(uuid);
  }

  ngDoCheck(): void {
    this.getLanguage();
  }

  getLanguage() {
   let language = localStorage.getItem('selectedLanguage') || 'en';
   this.translateService.use(language);
  }

  getTranslation(key: string) {
    return this.translateService.instant(key);
  }

  loadSurveyData(uuid: any) {
    this.isLoading = true;
    let apiReq = {
      uuid
    }
    this.customerSurveyService.getSurveyData(apiReq).subscribe((res: any) => {
      if (!res.status) {
        this.surveyPending = false;
        this.message = res.message;
      } else {
        this.surveyPending = true;
        this.response = res['output'];
        this.woNumber = res['output']['woNumber'];
        this.msn = res['output']['msn'];
        this.answerArray = this.response.questionsArray.map((res: any) => {
          return { question: res.question, answer: '' }
        })
      }
      this.isLoading = false;
    })
  }

  optionChange(event: any, questionIndex: number) {
    this.answerArray = this.answerArray.map((res: any, index: number) => {
      if (questionIndex === index) {
        return { ...res, answer: event.value }
      } else {
        return res
      }
    })
  }

  isSubmitDisable(): boolean {
    for (let item = 0; item <= this.answerArray.length - 1; item++) {
      if (this.answerArray[item].question.toLowerCase() !== 'comment' && !this.answerArray[item].answer) {
        return true;
      }
    }
    return false;
  }

  submit() {
    let output = this.answerArray.map((res: any) => {
      if (res.question.toLowerCase() === 'comment') {
        return { ...res, answer: res.answer.trim() }
      } return res
    })
    for (let i = 0; i < output.length; i++) {
      if (output[i].question.toLowerCase() === "comment") {
        this.comments = output.splice(i, 1)[0].answer;
      }
    }
    let apiRequest: any = {
      msn: this.msn,
      woNumber: this.woNumber,
      questionAnswer: output,
      comment: this.comments || 'NA'
    }
    this.customerSurveyService.submitSurvey(apiRequest).subscribe((res: any) => {
      if (res['status']) {
        this.surveyPending = false;
        this.toasterService.showToast(this.translateService.instant('Survey Completed'), 'success');
        this.message = res.message;
      } else {
        this.toasterService.showToast(res['message'], 'error');
      }
    })
  }
}