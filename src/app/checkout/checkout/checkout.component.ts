import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import {
  CartResponse,
  PaymentMethod,
  AddressRequest,
  OrderRequest,
  AddressResponse,
} from '../../interface/model';
import { CartService } from '../../services/cart.service';
import { OrderService } from '../../services/order.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AddressService } from '../../services/address.service';

import * as L from 'leaflet';

delete (L.Icon.Default.prototype as any)._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

@Component({
  selector: 'app-checkout',
  imports: [CommonModule, FormsModule],
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.css',
})
export class CheckoutComponent implements OnInit {
  savedAddresses = signal<AddressResponse[]>([]);
  selectedAddressId = signal<number | null>(null);
  useNewAddress = signal(false);
  loading = signal(false);
  error = signal('');
  success = signal('');

  paymentMethod = signal<PaymentMethod>('COD');
  paymentMethods: PaymentMethod[] = ['COD', 'UPI', 'ONLINE'];

  newAddress: AddressRequest = {
    street: '',
    city: '',
    state: '',
    pincode: '',
    country: 'India',
    houseNumber: '',
    landmark: '',
    addressType: 'HOME',
    area: '',
    latitude:0,
    longitude:0
  };

  hasAddresses = computed(() => this.savedAddresses().length > 0);

  private addressService = inject(AddressService);
  private orderService = inject(OrderService);
  private router = inject(Router);

  map: any;
  marker: any;
  searchQuery: string = '';

  

 /* initMap() {
    this.map = L.map('map').setView([23.0225, 72.5714], 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
    }).addTo(this.map);

    this.map.on('click', (e: any) => {
      const { lat, lng } = e.latlng;
      this.setMarker(lat, lng);
      this.getAddressFromLatLng(lat, lng);
    });
  }*/

   initMap() {
  if (this.map) {
    this.map.remove();   
  }

  this.map = L.map('map').setView([23.0225, 72.5714], 13);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap'
  }).addTo(this.map);

  this.map.on('click', (e: any) => {
    const { lat, lng } = e.latlng;
    this.setMarker(lat, lng);
    this.getAddressFromLatLng(lat, lng);
  });

  setTimeout(() => {
    this.map.invalidateSize(); 
  }, 200);
}

  greenIcon = L.icon({
    iconUrl:
      'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
  });

  setMarker(lat: number, lng: number) {
    if (this.marker) {
      this.map.removeLayer(this.marker);
    }

    this.marker = L.marker([lat, lng], { icon: this.greenIcon })
      .addTo(this.map)
      .openPopup();

    this.newAddress.latitude = lat;
    this.newAddress.longitude = lng;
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
    fetch(`https://photon.komoot.io/api/?q=${this.searchQuery}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.features.length > 0) {
          const coords = data.features[0].geometry.coordinates;

          const lng = coords[0];
          const lat = coords[1];

          this.map.setView([lat, lng], 15);
          this.setMarker(lat, lng);

          this.getAddressFromLatLng(lat, lng);
        }
      });
  }

  getAddressFromLatLng(lat: number, lng: number) {
    fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`,
    )
      .then((res) => res.json())
      .then((data) => {
        const addr = data.address;

        this.newAddress.city = addr.city || addr.town || addr.village || '';
        this.newAddress.state = addr.state || '';
        this.newAddress.pincode = addr.postcode || '';
        this.newAddress.country = addr.country || 'India';
        this.newAddress.area = addr.suburb || addr.county || '';
      });
  }

  ngOnInit() {
    this.loadAddresses();
  }

  loadAddresses() {
    this.addressService.getAll().subscribe({
      next: (res) => {
        this.savedAddresses.set(res);
        // auto-select first if available
        if (res.length > 0) {
          this.selectedAddressId.set(res[0].id);
          this.useNewAddress.set(false);
        } else {
          this.useNewAddress.set(true);
          setTimeout(() =>{
            this.initMap();
          }, 3000) // no saved address → show new form
        }
      },
      error: () => {
        this.useNewAddress.set(true);
        this.error.set('Unable to load saved addresses');
      },
    });
  }

  selectSaved(id: number) {
    this.selectedAddressId.set(id);
    this.useNewAddress.set(false);
    this.error.set('');
  }

  switchToNew() {
    this.selectedAddressId.set(null);
    this.useNewAddress.set(true);
    this.error.set('');
    setTimeout(() => {
      this.initMap();
    }, 200);
  }

  switchToSaved() {
    this.useNewAddress.set(false);
    if (this.savedAddresses().length > 0) {
      this.selectedAddressId.set(this.savedAddresses()[0].id);
    }
  }

  validateNewAddress(): boolean {
    if (this.newAddress.street.length < 5) {
      this.error.set('Street must be at least 5 characters');
      return false;
    }
    if (!/^[A-Za-z ]+$/.test(this.newAddress.city)) {
      this.error.set('Invalid city name');
      return false;
    }
    if (!/^[A-Za-z ]+$/.test(this.newAddress.state)) {
      this.error.set('Invalid state name');
      return false;
    }
    if (!/^[0-9]{6}$/.test(this.newAddress.pincode)) {
      this.error.set('Pincode must be 6 digits');
      return false;
    }
    return true;
  }


  deliveryInfo: any[] = [];

showDeliveryInfo(res: any) {
  this.deliveryInfo = res.shipments.map((s: any) => ({
    seller: s.sellerName,
    time: s.estimatedDeliveryTimeHours,
    distance: s.distance
  }));
}
  placeOrder() {
    this.error.set('');

    if (!this.useNewAddress() && !this.selectedAddressId()) {
      this.error.set('Please select a delivery address');
      return;
    }

    if (this.useNewAddress() && !this.validateNewAddress()) return;

    this.loading.set(true);

    const orderReq: OrderRequest = this.useNewAddress()
      ? { address: this.newAddress, paymentMethod: this.paymentMethod() }
      : {
          addressId: this.selectedAddressId()!,
          paymentMethod: this.paymentMethod(),
        };

    this.orderService.multiVendorCheckout(orderReq).subscribe({
      next: (res) => {
        this.loading.set(false);
        this.success.set('Order placed successfully! 🎉');
        this.showDeliveryInfo(res);
        setTimeout(() => this.router.navigate(['/customer/orders']), 120000);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err?.error?.message || 'Failed to place order');
      },
    });
  }
}
