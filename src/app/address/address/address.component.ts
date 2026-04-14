import { Component, inject, OnInit, signal } from '@angular/core';
import { AddressService } from '../../services/address.service';
import { AddressRequest, AddressResponse } from '../../interface/model';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';

import * as L from 'leaflet';

delete (L.Icon.Default.prototype as any)._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});


@Component({
  selector: 'app-address',
  imports: [CommonModule , FormsModule],
  templateUrl: './address.component.html',
  styleUrl: './address.component.css'
})
export class AddressComponent  implements OnInit{
map: any;
marker: any;
searchQuery: string = '';



ngAfterViewInit() {
  this.initMap();
}

initMap() {
  this.map = L.map('map').setView([23.0225, 72.5714], 13);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap'
  }).addTo(this.map);

  this.map.on('click', (e: any) => {
    const { lat, lng } = e.latlng;
    this.setMarker(lat, lng);
    this.getAddressFromLatLng(lat, lng);
  });

}

greenIcon = L.icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41]
  });


setMarker(lat: number, lng: number) {
  if (this.marker) {
    this.map.removeLayer(this.marker);
  }

  this.marker = L.marker([lat, lng], { icon: this.greenIcon })
    .addTo(this.map)
    .openPopup();

  this.form.latitude = lat;
  this.form.longitude = lng;
}


useCurrentLocation() {
  navigator.geolocation.getCurrentPosition((pos) => {
    const lat = pos.coords.latitude;
    const lng = pos.coords.longitude;

    this.map.setView([lat, lng], 15);
    this.setMarker(lat, lng);
    this.getAddressFromLatLng(lat, lng);
  });
}


searchLocation() {
  fetch(`https://photon.komoot.io/api/?q=${this.searchQuery}&limit=5`)
    .then(res => res.json())
    .then(data => {
      const results =  data

      if (data.features.length > 0) {
        const coords = data.features[0].geometry.coordinates;

        const lng = coords[0];
        const lat = coords[1];

        this.map.setView([lat, lng], 15);
        this.setMarker(lat, lng);

        this.getAddressFromLatLng(lat,lng);
      }
    });
}


getAddressFromLatLng(lat: number, lng: number) {
  fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`)
    .then(res => res.json())
    .then(data => {
      const addr = data.address;

      this.form.city = addr.city || addr.town || addr.village || '';
      this.form.state = addr.state || '';
      this.form.pincode = addr.postcode || '';
      this.form.country = addr.country || 'India';
      this.form.area = addr.suburb || addr.county || '';
    });
}


  private addressService = inject(AddressService);

  addresses = signal<AddressResponse[]>([]);
  selectedAddressId = signal<number | null>(null);

  editMode = signal(false);
  editingId = signal<number | null>(null);

  saving = signal(false);
  error = signal('');
  success = signal('');

  form: AddressRequest = {
    street: '',
    city: '',
    state: '',
    pincode: '',
    country: 'India',
    houseNumber: '',
    landmark: '',
    addressType: 'HOME',  // Default address type to 'HOME'    
    area: ''  ,
    latitude: 0,
    longitude: 0    // Default area to empty string

  };

  ngOnInit(): void {
    this.loadAddresses();
  }

  loadAddresses() {
    this.addressService.getAll().subscribe({
      next: res => this.addresses.set(res),
      error: () => this.error.set('Failed to load addresses')
    });
  }

  save() {
    if (!this.validateForm()) return;

    this.saving.set(true);
    this.error.set('');

    const req = this.editMode() && this.editingId()
      ? this.addressService.update(this.editingId()!, this.form)
      : this.addressService.addAddress(this.form);

    req.subscribe({
      next: (addr) => {
        this.saving.set(false);

        if (this.editMode()) {
          this.addresses.update(list =>
            list.map(a => a.id === addr.id ? addr : a)
          );
          this.success.set('Address updated!');
        } else {
          this.addresses.update(list => [...list, addr]);
          this.success.set('Address added!');
        }

        this.resetForm();
        setTimeout(() => this.success.set(''), 2000);
      },
      error: (err: HttpErrorResponse) => {
        this.saving.set(false);
        this.error.set(err?.error?.message || 'Failed to save address');
      }
    });
  }

  validateForm(): boolean {
    if (this.form.street.length < 5) {
      this.error.set('Street must be at least 5 characters');
      return false;
    }
    if (!/^[A-Za-z ]+$/.test(this.form.city)) {
      this.error.set('Invalid city');
      return false;
    }
    if (!/^[A-Za-z ]+$/.test(this.form.state)) {
      this.error.set('Invalid state');
      return false;
    }
    if (!/^[0-9]{6}$/.test(this.form.pincode)) {
      this.error.set('Pincode must be 6 digits');
      return false;
    }
    return true;
  }

  selectAddress(id: number) {
    this.selectedAddressId.set(id);
  }

  editAddress(addr: AddressResponse) {
    this.editMode.set(true);
    this.editingId.set(addr.id);
    this.form = { ...addr };
  }

  deleteAddress(id: number) {
    this.addressService.delete(id).subscribe(() => {
      this.addresses.update(list => list.filter(a => a.id !== id));
    });
  }

 

  cancelEdit() {
    this.resetForm();
  }

  resetForm() {
    this.editMode.set(false);
    this.editingId.set(null);
    this.form = {
      street: '',
      city: '',
      state: '',
      pincode: '',
      country: 'India',
      houseNumber: '',
      landmark: '',
      addressType: 'HOME',  // Default address type to 'HOME'        
      area: ''      // Default area to empty string
    };
  }



 /* ngOnInit(): void {
    this.addAddress();
    this.getAddressById(1);
  }


  private addressService =  inject(AddressService);

  addresses = signal<AddressResponse[]>([]);
  editMode = signal(false);
  editingId =  signal<number | null>(null);
  saving =  signal(false);
  error =  signal('');
  success=  signal('');

  form: AddressRequest ={street: '', city: '',state: '', pincode: '', country: 'India'};

  addAddress(){
    this.addressService.addAddress(this.form).subscribe({
      next: addr => {
        this.addresses.update(list => [...list, addr]);
        this.resetForm();
      },
      error: err => {
        this.error.set(err?.error?.message || 'Failed to save address');
      }
    });
  }

  getAddressById(id: number){
    this.addressService.getById(id).subscribe({
      next: addr =>{
        this.form = {street: addr.street, city: addr.city, state: addr.state, pincode: addr.pincode, country: addr.country || 'India' };  
      },
      error: err =>{
        this.error.set(err?.error?.message || 'Failed to fetch address');
      }
    })
  }
  save(){
    this.saving.set(true);
    this.error.set('');
    
    const req = this.editMode() && this.editingId()
      ? this.addressService.update(this.editingId()!, this.form)
      : this.addressService.addAddress(this.form);



      req.subscribe({
      next: (addr) => {
        this.saving.set(false);
        if (this.editMode()) {
          this.addresses.update(list => list.map(a => a.id === addr.id ? addr : a));
          this.success.set('Address updated!');
        } else {
          this.addresses.update(list => [...list, addr]);
          this.success.set('Address added!');
        }
        this.resetForm();
        setTimeout(() => this.success.set(''), 2500);
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(err?.error?.message || 'Failed to save address');
      }
    });
  }



    editAddress(addr: AddressResponse) {
    this.editMode.set(true);
    this.editingId.set(addr.id);
    this.form = { street: addr.street, city: addr.city, state: addr.state, pincode: addr.pincode, country: addr.country || 'India' };
  }
 
  deleteAddress(id: number) {
    this.addressService.delete(id).subscribe(() => {
      this.addresses.update(list => list.filter(a => a.id !== id));
    });
  }
 
  cancelEdit() { this.editMode.set(false); this.editingId.set(null); this.resetForm(); }
 
  resetForm() {
    this.editMode.set(false);
    this.editingId.set(null);
    this.form = { street: '', city: '', state: '', pincode: '', country: 'India' };
 
  }
  */
  
}

