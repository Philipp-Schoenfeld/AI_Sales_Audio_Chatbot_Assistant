import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { 
  faHeart, 
  faShare, 
  faDownload, 
  faPlus, 
  faCheck, 
  faExclamationTriangle,
  faInfoCircle,
  faCheckCircle
} from '@fortawesome/free-solid-svg-icons';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule, FontAwesomeModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent {
  faHeart = faHeart;
  faShare = faShare;
  faDownload = faDownload;
  faPlus = faPlus;
  faCheck = faCheck;
  faExclamationTriangle = faExclamationTriangle;
  faInfoCircle = faInfoCircle;
  faCheckCircle = faCheckCircle;

  selectedTab = 0;
  isModalOpen = false;
  progressValue = 65;
  ratingValue = 4;
  isChecked = false;
  radioValue = 'option1';
  rangeValue = 50;
  selectedOption = '';

  tableData = [
    { id: 1, name: 'John Doe', email: 'john@example.com', role: 'Admin' },
    { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'User' },
    { id: 3, name: 'Bob Johnson', email: 'bob@example.com', role: 'Moderator' }
  ];

  selectTab(index: number) {
    this.selectedTab = index;
  }

  openModal() {
    this.isModalOpen = true;
  }

  closeModal() {
    this.isModalOpen = false;
  }

  onSelectChange(event: Event) {
    const target = event.target as HTMLSelectElement;
    this.selectedOption = target.value;
  }
}