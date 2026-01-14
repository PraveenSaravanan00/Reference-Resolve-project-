import { Component, OnInit, OnChanges,SimpleChanges} from '@angular/core';
import {  Input } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import * as Highcharts from 'highcharts';

@Component({
  selector: 'app-piechart-category',
  templateUrl: './piechart-category.component.html',
  styleUrls: ['./piechart-category.component.css'],
})
export class PiechartCategoryComponent implements OnInit {
  @Input() categoryData: any;
  highcharts = Highcharts;
  updateFlag = false;
  chartOptions: Highcharts.Options = {
    title: {
      text: ""
    },
    xAxis: {
      title: {
        text: 'Tokyo'
      }
    },
    yAxis: {
      title: {
        text: this.translateService.instant("Temperature")
      }
    },
    plotOptions: {
      pie: {
            allowPointSelect: true,
            cursor: 'pointer',
            showInLegend: false,
            size: 200,
            dataLabels: {
              enabled: true,
              connectorWidth: 0
          }
        }
    },
    series: [{
      name: this.translateService.instant('Brands'),
      type: 'pie',
/*       data: [
        {
          name: 'Chrome',
          y: 21.41,
        },
        {
          name: 'Internet Explorer',
          y: 11.84,
        },
        {
          name: 'Firefox',
          y: 10.85,
        },
        {
          name: 'Edge',
          y: 4.67,
        },
        {
          name: 'Safari',
          y: 4.18,
        },
        {
          name: 'Other',
          y: 2.61,
        },
      ], */
    }],
    credits: {
      enabled: false
    },
    colors: [
      '#ff0080', 
      '#ccffeb', 
      '#00e673', 
      '#33ffbb'
    ],
  }
  categoryDataOnchange: any;
  constructor(private translateService: TranslateService){}
  ngOnInit(): void {
    this.loadChartData(this.categoryDataOnchange);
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
    this.categoryDataOnchange = changes.categoryData.currentValue;
    this.loadChartData(this.categoryDataOnchange);
  }

  loadChartData(categoryDataOnchange:any){
    if(categoryDataOnchange !=""){
      this.chartOptions.series= this.categoryData;
      this.chartOptions.series = [{
        name: this.translateService.instant('Category Count'),
        type: 'pie',
        data: this.categoryData
      }]
      this.chartOptions.title ={
        text:""
      }
    }else{
      this.chartOptions.series = [{
        name: this.translateService.instant('Brands'),
        type: 'pie',
        data:[]
      }];
      this.chartOptions.title ={
        text:this.translateService.instant("No Data to display")
      }
    }
    this.updateFlag = true;
  }
}
