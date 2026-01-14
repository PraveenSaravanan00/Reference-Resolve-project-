import { Injectable } from '@angular/core';
import * as CryptoJS from 'crypto-js';

@Injectable({
  providedIn: 'root'
})
export class EncryptDecryptService {
    private key = CryptoJS.enc.Base64.parse('sHY51f3kGP5luk+hEKScjzbZC4U+eoxLMQ9i46aYxSI=');
    constructor() {}
    
    // Methods for the encrypt and decrypt Using AES
    encryptCBC(msg: string) {
		const iv = CryptoJS.lib.WordArray.random(128 / 8);
		const encrypted = CryptoJS.AES.encrypt(msg, this.key, {
		  iv: iv,
		  padding: CryptoJS.pad.Pkcs7,
		  mode: CryptoJS.mode.CBC
		});
		const transitmessage = iv.clone().concat(encrypted.ciphertext);
		return CryptoJS.enc.Base64.stringify(transitmessage);
	}
	
	decryptCBC(msg: string) {
		var value = CryptoJS.enc.Base64.parse(msg);
		var iv = CryptoJS.lib.WordArray.create(value.words.slice(0, 16 / 4));
		var payload = CryptoJS.lib.WordArray.create(value.words.slice(16 / 4));
		var payloadStr = CryptoJS.enc.Base64.stringify(payload);
		const decrypted = CryptoJS.AES.decrypt(payloadStr, this.key, {
		  iv: iv,
		  padding: CryptoJS.pad.Pkcs7,
		  mode: CryptoJS.mode.CBC
		});
		return CryptoJS.enc.Utf8.stringify(decrypted);
	}
}
