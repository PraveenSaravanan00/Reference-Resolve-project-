import { Component, OnInit, OnChanges,SimpleChanges } from '@angular/core';
import {  Input } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import * as Highcharts from 'highcharts';

@Component({
  selector: 'app-piechart-country',
  templateUrl: './piechart-country.component.html',
  styleUrls: ['./piechart-country.component.css']
})
export class PiechartCountryComponent implements OnInit {
  highcharts = Highcharts;
  @Input() countryData: any;
  updateFlag = false;
  chartOptions: Highcharts.Options = {
    title: {
      text: ""
    },
    chart: {
      plotBackgroundColor: undefined,
      plotBorderWidth: undefined,
      plotShadow: false,
      type: 'pie'
      },  
    xAxis: {
      title: {
        text: 'Tokyo'
      }
    },
    yAxis: {
      title: {
        text: "Temeprature"
      }
    },
    plotOptions: {
      pie: {
            allowPointSelect: true,
            cursor: 'pointer',
            showInLegend: false,
            size: 300,
            dataLabels: {
              enabled: true,
              connectorWidth: 0
          }

        }
    },
    series:[] /* [{
      name: 'Brands',
      type: 'pie',
      data: [{
        name: 'Europe',
        y: 61.41
        }, {
        name: 'ANZ',
        y: 11.84
        }, {
          name: 'dsd',
          y: 11.84
          }]
    }] */,
    credits: {
      enabled: false
    },
    colors: [
      '#0077b3', 
      '#00b36b', 
      '#c299ff', 
      '#80699B'
    ],
  }
  countryDataOnchange: any;
  constructor(private translateService: TranslateService){}
  ngOnInit(): void {
    this.loadChartData(this.countryDataOnchange);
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
    this.countryDataOnchange = changes.countryData.currentValue;
    this.loadChartData(this.countryDataOnchange);
  }

  loadChartData(countryDataOnchange: any){
    if(countryDataOnchange != ""){
       this.chartOptions.series= this.countryData;
      this.chartOptions.series = [{
        name: this.translateService.instant('Country Count'),
        type: 'pie',
        data: this.countryData
      }]
      this.chartOptions.title ={
        text:""
      }
    }else{
      this.chartOptions.series = [{
        name: this.translateService.instant('Brands'),
        type: 'pie',
        data: []
      }];
      this.chartOptions.title ={
        text:this.translateService.instant("No Data to display")
      }
    }
    this.updateFlag = true;
  }
}
  