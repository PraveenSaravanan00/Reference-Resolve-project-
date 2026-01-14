import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoaderComponent } from './loader.component';
import { DisplayImagesComponent } from '../display-images/display-images.component';
import { DisplayVideosComponent } from '../display-videos/display-videos.component';
import { GalleriaModule } from 'primeng/galleria';
import { MatIconModule } from '@angular/material/icon';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { HttpClient } from '@angular/common/http';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { environment } from 'src/environments/environment';

export const createTranslateLoader = (http: HttpClient) => {
  return new TranslateHttpLoader(http, `${environment.apiUrl}/ResolveAp/awsS3/downloadFile/translation-files/`, '.json');
};

@NgModule({
  imports: [CommonModule,GalleriaModule, MatIconModule,
    TranslateModule.forRoot({ defaultLanguage: 'en',
      loader: {
        provide: TranslateLoader,
        useFactory: (createTranslateLoader),
        deps: [HttpClient]
      }
    })
  ],
  declarations: [LoaderComponent, DisplayImagesComponent, DisplayVideosComponent],
  exports: [LoaderComponent, DisplayImagesComponent, DisplayVideosComponent],
})
export class LoaderModule { }
