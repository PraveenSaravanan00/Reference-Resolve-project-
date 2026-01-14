import { Component, OnInit, OnChanges,SimpleChanges } from '@angular/core';
import {  Input } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import * as Highcharts from 'highcharts';
import { ColumnFilter } from 'primeng/table';

@Component({
  selector: 'app-highchart-casetype',
  templateUrl: './highchart-casetype.component.html',
  styleUrls: ['./highchart-casetype.component.css']
})
export class HighchartCasetypeComponent implements OnInit {
  Highcharts = Highcharts;
  chartOptions: any;
  @Input() highCaseType: any;
  updateFlag = false;
  caseTypeDataOnchange:any;
  constructor(private translateService: TranslateService){
  }
  ngOnInit(): void {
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
  
  ngOnChanges(changes: SimpleChanges): void {
    this.caseTypeDataOnchange = changes.highCaseType.currentValue;
    if(this.caseTypeDataOnchange != ""){
      this.chartOptions = {
        chart: {
            type: 'column'
        },
        title: {
            text: this.translateService.instant('CaseType Wise Count')
        },
        legend: {
          itemDistance: 50
        },
        xAxis: {
            categories: this.highCaseType.totalCasesType
        },
        yAxis: {
            title: {
                text: 'Values',
                align: 'high'
            }
        },  
        plotOptions: {
            column: {
                dataLabels: {
                    enabled: false
                }
            },
            series: {
                stacking: 'normal'
            }
        },
        credits:{
            enabled: false
        },
        series: this.highCaseType.allcaseTypeCount,
        colors: ['#FF6A00', '#1aa3ff', '#00b3b3', '#ff3399', '#8246AF', '#ff0000', '#6AC346'],
      };
    }else{
      this.chartOptions = {
        chart: {
            type: 'column'
        },
        title: {
            text: this.translateService.instant('No data to display')
        },
        legend: {
          enabled:false 
        },
        xAxis: {
            categories: []
        },
        yAxis: {
            min: 0,
            title: {
                text: 'values',
            },
            labels: {
                overflow: 'justify'
            }
        },
        tooltip : {
            valueSuffix: ''
        },
        credits:{
            enabled: false
        },
        series: []
      };
    }
   
    /* this.caseTypeDataOnchange = changes.highCaseType.currentValue;
    this.loadBidChartData(this.caseTypeDataOnchange); */
  }

  loadBidChartData(caseTypeDataOnchange:any): void {
   /*  if(caseTypeDataOnchange !="null"){
      this.chartOptions.series= this.highCaseType.allcaseTypeCount;
      this.chartOptions.xAxis = [{
        type:"category",
        categories: this.highCaseType.totalCasesType
      }]
    }else{
      this.chartOptions.xAxis = [{
        type:"category",
        categories:[]
      }]
      this.chartOptions.series=[{
        name: '',
        type:'column',
        data: []
      }, {
        name: '',
        type:'column',
        data: []
      }, {
        name: '',
        type:'column',
        data: []
      }, {
        name: '',
        type:'column',
        data: []
      }, {
        name: '',
        type:'column',
        data: []
      }, {
        name: '',
        type:'column',
        data: []
      }, {
        name: '',
        type:'column',
        data: []
      }];
      this.chartOptions.title ={
        text:"No data to display"
      }
      this.chartOptions.legend ={
        enabled:false
      }
    }
    this.updateFlag = true; */

  }
}