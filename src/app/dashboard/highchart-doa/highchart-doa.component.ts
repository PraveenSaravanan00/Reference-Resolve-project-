import { Component, OnInit,OnChanges,SimpleChanges } from '@angular/core';
import {  Input } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import * as Highcharts from 'highcharts';

@Component({
  selector: 'app-highchart-doa',
  templateUrl: './highchart-doa.component.html',
  styleUrls: ['./highchart-doa.component.css']
})
export class HighchartDoaComponent implements OnInit {
  highcharts = Highcharts;
  @Input() doaData: any;
  updateFlag = false;
  chartOptions: Highcharts.Options = {
    title: {
      text: ""
    },
    xAxis: {
      type:"category",
      categories: [
        'DOA',
        'Invalid Data',
        'NTF'
      ]
    },
    yAxis: {
      title: {
        text: this.translateService.instant("Temperature")
      }
    },
    plotOptions: {
      series: {
        stacking: 'normal'
      },
      column: {
        colorByPoint: true
      }
    },
    series: [{
 /*      data: [{
        name: "DOA",
        y: 35
      },
      {
      name: "Invalid Data",
      y: 10
      },
      {
      name: "NTF",
      y: 20
      }], */
      type: 'column'
    }],
    credits: {
      enabled: false
    },
    legend: {
      enabled: false,
    },
    colors: [
      '#00FA9A', 
      '#ff0000', 
      '#FFDE2B'
      ],
  }
  doaDataOnchange: any;
  constructor(private translateService: TranslateService){}
  ngOnInit(): void {
    this.loadChartData(this.doaDataOnchange);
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
    this.doaDataOnchange = changes.doaData.currentValue;
    this.loadChartData(this.doaDataOnchange);
  }

  loadChartData(doaDataOnchange:any){
    if(doaDataOnchange != ""){
      this.chartOptions.series = [{
        type: 'column',
        data: this.doaData
      }]
    } else{
      this.chartOptions.series = [{
        type: 'column',
        data: []
      }]
      this.chartOptions.title = {
        text:this.translateService.instant('No data to display')
      }
    }
    this.updateFlag = true;
  }
  
}