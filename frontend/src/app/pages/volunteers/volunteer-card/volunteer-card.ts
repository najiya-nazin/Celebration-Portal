import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

interface VolunteerRole {
  icon: string;
  tag: string;
  title: string;
  description: string;
}

@Component({
  selector: 'app-volunteer-card',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './volunteer-card.html',
  styleUrl: './volunteer-card.css',
})
export class VolunteerCard {

  volunteerRoles: VolunteerRole[] = [

    {
      icon: 'how_to_reg',
      tag: 'Front Desk',
      title: 'Registration Desk',
      description: 'Welcome participants, verify registrations, and guide visitors.'
    },

    {
      icon: 'mic',
      tag: 'Stage & Events',
      title: 'Stage Management',
      description: 'Coordinate stage events and ensure programs run smoothly.'
    },

    {
      icon: 'restaurant',
      tag: 'Onam Sadya',
      title: 'Food Distribution',
      description: 'Assist in serving traditional Onam Sadya to participants.'
    },

    {
      icon: 'palette',
      tag: 'Pookalam & Decor',
      title: 'Decoration Team',
      description: 'Decorate the venue with Pookalam, flowers, and festive themes.'
    },

    {
      icon: 'photo_camera',
      tag: 'Media Team',
      title: 'Photography',
      description: 'Capture memorable moments during the celebration.'
    },

    {
      icon: 'handshake',
      tag: 'Guest Care',
      title: 'Hospitality',
      description: 'Help guests, speakers, and participants feel welcomed.'
    },

    {
      icon: 'event_note',
      tag: 'Operations',
      title: 'Event Coordinator',
      description: 'Coordinate volunteers and manage event activities.'
    }

  ];
}
