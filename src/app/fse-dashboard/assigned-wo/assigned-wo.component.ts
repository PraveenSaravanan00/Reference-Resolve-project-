import { ChangeDetectorRef, Component, Input } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import * as Highcharts from 'highcharts';

@Component({
  selector: 'app-assigned-wo',
  templateUrl: './assigned-wo.component.html',
  styleUrls: ['./assigned-wo.component.scss']
})
export class AssignedWoComponent {
  @Input() chartList: { chartId: string, title: string, keyX: string, keyY: string, data: any[] }[] = [];

  constructor(private translateService: TranslateService, private cdr: ChangeDetectorRef) { }

  ngOnChanges(): void {
    if (this.chartList?.length) {
      setTimeout(() => {
        this.renderAllCharts();
      }, 0);
    }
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

  renderAllCharts(): void {
    for (const chart of this.chartList) {
      this.renderBarChart(chart.chartId, chart.title, chart.keyX, chart.keyY, chart.data);
    }
  }

  renderBarChart(chartId: string, title: string, keyX: string, keyY: string, data: any[]): void {
    Highcharts.chart(chartId, {
      chart: {
        type: 'column',
      },
      title: {
        text: data?.length
          ? title ? this.getTranslation(title): ''
          : this.translateService.instant("No Data to display"),
      },
      credits: {
        enabled: false,
      },
      tooltip: {
        headerFormat: `<span class="mb-2">{point.key}</span><br>`,
        pointFormat: '<span> {point.y}</span>',
        useHTML: true,
      },
      xAxis: {
        type: 'category',
        title: {
          text: keyX || 'X Axis'
        }
      },
      yAxis: {
        min: 0,
        title: {
          text: keyY || 'Y Axis',
          align: 'high'
        },
        labels: {
          overflow: 'justify'
        }
      },
      plotOptions: {
        bar: {
          dataLabels: {
            enabled: true,
            format: '{point.y}'
          }
        }
      },
      legend: {
        enabled: false
      },
      series: [{
        name: 'Work Orders',
        type: 'column',
        data: data.map(item => ({
          name: item.valueX,
          y: item.valueY
        }))
      }]
    } as any);
  }
}
