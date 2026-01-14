import { Component, OnInit, OnChanges,SimpleChanges} from '@angular/core';
import {  Input } from '@angular/core';
import * as Highcharts from 'highcharts';
import { Options } from "highcharts";
import { PiechartCategoryComponent } from '../piechart-category/piechart-category.component';
import  More from 'highcharts/highcharts-more';
More(Highcharts);
import Drilldown from 'highcharts/modules/drilldown';
Drilldown(Highcharts);

import { DashboardService } from 'src/app/_services/dashboard.service';
import { TranslateService } from '@ngx-translate/core';


@Component({
  selector: 'app-service-completion',
  templateUrl: './service-completion.component.html',
  styleUrls: ['./service-completion.component.scss'],
})
export class ServiceCompletionComponent implements OnInit {
  Highcharts = Highcharts;
  @Input() public serviceCompletionReq:any;
  updateFlag = false;
  chartOptions!: Highcharts.Options;
  serviceCompletionOnChange: any;

  constructor(public _dashboard:DashboardService,
    private translateService: TranslateService
  ) { }

  ngOnInit(): void {
    this.serviceCompletionOnChange = this.serviceCompletionReq;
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
  
  ngOnChanges(changes: SimpleChanges):void {
    this.serviceCompletionOnChange = changes.serviceCompletionReq.currentValue;
    this.serviceCompletionGraph(this.serviceCompletionOnChange);
  }

  async serviceCompletionGraph(apiRes:any){ 
      if(apiRes != "" && apiRes !="null"){
        this.chartOptions = {
          chart: {
              type: 'pie'
          },
          title: {
            text: ''
          },
          subtitle: {
              text: ''
          },
          xAxis: {
              showEmpty: false
          },
          yAxis: {
              showEmpty: false
          },
          plotOptions: {
              series: {
                  dataLabels: {
                      enabled: true,
                      format: '{point.name}: {point.y:.1f}%'
                  }
              }
          },
        
          tooltip: {
              headerFormat: '<span style="font-size:11px">{series.name}</span><br>',
              pointFormat: '<span style="color:{point.color}">{point.name}</span>: <b>{point.y:.2f}%</b> of total<br/>'
          },
        
          series: [{
              name: 'Service Completion',
              colorByPoint: true,
              type:'pie',
              data: apiRes.pieGraphDetails.series.data /* [{
                "drilldown": 'matchsn',
                "name": 'With Diag log',
                "y": 0
              },
              {
                "drilldown": 'reason',
                "name": 'Without Diag log',
                "y": 0
              }] */
          }],
         drilldown: {
              series: [{
                  type: 'column',
                  id: 'matchsn',
                  data: apiRes.drillDownGraphDetails[0].series[0].data/* [{
                    name:"Yes",
                    y: 0
                    },
                    {
                    name:"No",
                    y: 0
                    }] */
              },
              {
                type: 'column',
                id: 'reason',
                data:[]/*  [{
                  name:"Yes",
                  y: 30
                  },
                  {
                  name:"No",
                  y: 40
                  }] */
            }]
          }
    
       }

      }else{
        this.chartOptions = {
          chart: {
            type: ''
          },
          title:{
            text:this.translateService.instant("No Data to Display")
          },
          series:[{
            type:'pie',
            data:[]
          }],
          drilldown:{
            series:[]
          },
          plotOptions:{
            series:{}
          }
        }  
      }
      
    this.updateFlag = true;

  }


}
