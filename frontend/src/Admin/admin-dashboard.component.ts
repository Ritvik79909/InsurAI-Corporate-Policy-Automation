import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminService, DashboardSummary } from './admin.service';

import { AdminChartsPanelComponent } from './admin-charts-panel.component';
import { AdminManagementPanelComponent } from './admin-management-panel.component';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, AdminChartsPanelComponent, AdminManagementPanelComponent],
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.css']
})
export class AdminDashboardComponent implements OnInit, OnDestroy {
  summary: DashboardSummary | null = null;
  userStats: any[] = [];
  appointmentStats: any[] = [];
  recentAppointments: any[] = [];
  latestUsers: any[] = [];

  activeSection: 'dashboard' | 'users' | 'policies' = 'dashboard';

  loading: boolean = false;
  chartsLoading: boolean = false;
  error: string = "";

  private intervalId: any;

  constructor(private adminService: AdminService, private cdr: ChangeDetectorRef) { }

  ngOnInit() {
    this.loadDashboard();

    // refresh charts every 60s
    this.intervalId = setInterval(() => {
      this.loadChartsOnly();
    }, 60000);
  }

  ngOnDestroy() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  }

  loadDashboard() {
    this.loading = true;
    this.error = "";



    this.adminService.getDailyUserStats().subscribe({
      next: (res) => this.userStats = res || [],
      error: (err) => console.error(err)
    });

    this.adminService.getDailyAppointmentStats().subscribe({
      next: (res) => this.appointmentStats = res || [],
      error: (err) => console.error(err)
    });

    this.adminService.getRecentAppointments().subscribe({
      next: (res) => this.recentAppointments = res || [],
      error: (err) => console.error(err)
    });

    this.adminService.getLatestUsers().subscribe({
      next: (res) => {
        this.latestUsers = res || [];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  loadChartsOnly() {
    this.chartsLoading = true;
    this.adminService.getDailyUserStats().subscribe({
      next: (res) => this.userStats = res || [],
      error: (err) => console.error(err)
    });
    this.adminService.getDailyAppointmentStats().subscribe({
      next: (res) => {
        this.appointmentStats = res || [];
        this.chartsLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        this.chartsLoading = false;
        this.cdr.detectChanges();
      }
    });
  }



  setActiveSection(section: 'dashboard' | 'users' | 'policies') {
    this.activeSection = section;
    this.cdr.detectChanges();
  }
}
