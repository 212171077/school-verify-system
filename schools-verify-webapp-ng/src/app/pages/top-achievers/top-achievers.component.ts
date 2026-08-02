import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { TopAchiever, MinisterialAward, NotedAchiever, TopAchieversData } from 'src/app/model/top-achiever';

@Component({
  selector: 'app-top-achievers',
  standalone: true,
  imports: [CommonModule, ButtonModule, CardModule, ToastModule],
  templateUrl: './top-achievers.component.html',
  styleUrls: ['./top-achievers.component.scss'],
  providers: [MessageService]
})
export class TopAchieversComponent implements OnInit {

  topAchieversData: TopAchieversData = {
    topThree: [],
    ministerialAwards: [],
    notedAchievers: [],
    academicYear: '2025'
  };

  constructor(private messageService: MessageService) {}

  ngOnInit(): void {
    this.loadTopAchieversData();
  }

  loadTopAchieversData(): void {
    // Hardcoded data - can be replaced with API call later
    this.topAchieversData = {
      academicYear: '2025',
      topThree: [
        {
          rank: 1,
          learnerName: 'Mihir Modi',
          school: 'Greenside High School',
          district: 'Johannesburg South District',
          image: 'assets/images/achievers/mihir-modi.jpg'
        },
        {
          rank: 2,
          learnerName: 'Wilhelm Gustav Liebenberg',
          school: 'Hoërskool Montana',
          district: 'Tshwane North District',
          image: 'assets/images/achievers/wilhelm-liebenberg.jpg'
        },
        {
          rank: 3,
          learnerName: 'Kamogelo Aaron Tshabalala',
          school: 'Acudeo College Kirkney',
          district: 'Tshwane West District',
          achievement: 'National Top Achiever for Independent Schools',
          image: 'assets/images/achievers/kamogelo-tshabalala.jpg'
        }
      ],
      ministerialAwards: [
        {
          learnerName: 'Nchongatakor Blessing Besong',
          school: 'Jeppe High School for Girls',
          location: 'Johannesburg',
          award: "Minister's Top Achiever Award",
          recognition: 'Excellence despite challenging circumstances',
          image: 'assets/images/achievers/nchongatakor-besong.jpg'
        },
        {
          learnerName: 'Tshepo Tiyane Hlongoane',
          school: 'JB Matabane Secondary School',
          location: 'Ivory Park',
          award: 'Provincial Top Achiever Award',
          recognition: 'Top achiever in the province',
          image: 'assets/images/achievers/tshepo-hlongoane.jpg'
        }
      ],
      notedAchievers: [
        {
          learnerName: 'Size Gule',
          school: 'St John\'s College',
          distinctions: 9,
          image: 'assets/images/achievers/size-gule.jpg'
        },
        {
          learnerName: 'Kelly Philips',
          school: 'Dainfern College',
          distinctions: 9,
          image: 'assets/images/achievers/kelly-philips.jpg'
        }
      ]
    };
  }

  getPlacementMedal(rank: number): string {
    switch (rank) {
      case 1:
        return '🥇';
      case 2:
        return '🥈';
      case 3:
        return '🥉';
      default:
        return '';
    }
  }

  getPlacementColor(rank: number): string {
    switch (rank) {
      case 1:
        return '#FFD700'; // Gold
      case 2:
        return '#C0C0C0'; // Silver
      case 3:
        return '#CD7F32'; // Bronze
      default:
        return '#007bff';
    }
  }

  getDefaultAvatar(): string {
    return 'assets/layout/images/default-avatar.png';
  }

  onImageError(event: any): void {
    event.target.src = this.getDefaultAvatar();
  }
}
