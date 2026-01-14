import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CheckInOutService } from '../_services/check-in-out.service';
import { TranslateService } from '@ngx-translate/core';
declare var kakao: { maps: { LatLng: new (arg0: number, arg1: number) => any; }; };

@Component({
  selector: 'app-fse-location',
  templateUrl: './fse-location.component.html',
  styleUrls: ['./fse-location.component.scss']
})
export class FseLocationComponent implements OnInit {

  mapsURL = ``;
  zoom = 5;
  from: any;
  to: any;
  directionResult: google.maps.DirectionsResult | undefined
  woNumber!: string | null;
  fseId!: string | null;
  lastUpdated: any
  message = '';
  constructor(
    private route: ActivatedRoute,
    private _checkinoutService: CheckInOutService,
    private translateService: TranslateService) {

  }

  ngOnInit(): void {
    this.fseId = this.route.snapshot.paramMap.get('fseId');
    this.getMapDetails();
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

  async getMapDetails() {
    let apiRes = await this._checkinoutService.getFseLiveLoc(this.fseId);
    if (apiRes.status) {
      if (apiRes?.output.countryCode === 'KR') {
        let cordinates1 = new kakao.maps.LatLng(apiRes?.output?.latitude, apiRes?.output?.longitude).toCoords();
        this.mapsURL = `https://map.kakao.com/?sX=${cordinates1.La}&sY=${cordinates1.Ma}&sName=`;       
        if(apiRes?.output?.customerLatitude && apiRes?.output?.customerLongitude) {
          let cordinates2 = new kakao.maps.LatLng(apiRes?.output?.customerLatitude, apiRes?.output?.customerLongitude).toCoords();;
          this.mapsURL = `https://map.kakao.com/?sX=${cordinates1.La}&sY=${cordinates1.Ma}&sName=&eX=${cordinates2.La}&eY=${cordinates2.Ma}&eName=`;
        }
        this.lastUpdated = new Date(apiRes?.output?.updatedDateTime);
      } else {
        this.from = new google.maps.LatLng(apiRes?.output?.latitude, apiRes?.output?.longitude);
        this.to = new google.maps.LatLng(apiRes?.output?.customerLatitude, apiRes?.output?.customerLongitude);
        this.lastUpdated = new Date(apiRes?.output?.updatedDateTime);
        if (this.from && this.to) {
          this.mapsURL = 'https://www.google.com/maps/embed/v1/directions?key=AIzaSyAyRpCZjh2mR43qci840tVkYZc_9wiMPhY';
          this.mapsURL = `${this.mapsURL}&origin=${apiRes?.output?.latitude},${apiRes?.output?.longitude}`;
          if (apiRes?.output?.customerLatitude && apiRes?.output?.customerLongitude) {
            this.mapsURL = `${this.mapsURL}&destination=${apiRes?.output?.customerLatitude},${apiRes?.output?.customerLongitude}`;
          } else {
            this.mapsURL = `https://www.google.com/maps/embed/v1/place?key=AIzaSyAyRpCZjh2mR43qci840tVkYZc_9wiMPhY&q=${apiRes?.output?.latitude},${apiRes?.output?.longitude}`;
          }
        }
      }
    } else if (!apiRes.status && apiRes.message) {
      this.message = apiRes.message;
    }
  }
}
