import { Routes } from '@angular/router';

import { Splash } from './pages/splash/splash';

import { Login } from './auth/login/login';
import { Register } from './auth/register/register';
import { ForgotPassword } from './auth/forgot-password/forgot-password';
import { ResetPassword } from './auth/reset-password/reset-password';

import { authGuard } from './guards/auth-guard';
import { adminGuard } from './guards/admin-guard';
import { userGuard } from './guards/user-guard';

import { AdminLayout } from './layout/admin-layout/admin-layout';

import { AdminDashboard } from './pages/admin-dashboard/admin-dashboard';
import { UserDashboard } from './pages/user-dashboard/user-dashboard';

import { AnnouncementList } from './pages/announcements/announcement-list/announcement-list';
import { AnnouncementForm } from './pages/announcements/announcement-form/announcement-form';

import { EventList } from './pages/events/event-list/event-list';
import { EventForm } from './pages/events/event-form/event-form';
import { EventDetails } from './pages/events/event-details/event-details';

import { VolunteerList } from './pages/volunteers/volunteer-list/volunteer-list';
import { VolunteerCard } from './pages/volunteers/volunteer-card/volunteer-card';
import { VolunteerApply } from './pages/volunteers/volunteer-apply/volunteer-apply';
import { MyVolunteer } from './pages/volunteers/my-volunteer/my-volunteer';

import { GalleryList } from './pages/gallery/gallery-list/gallery-list';
import { GalleryForm } from './pages/gallery/gallery-form/gallery-form';
import { GalleryCategory } from './pages/gallery/gallery-category/gallery-category';

import { SponsorList } from './pages/sponsors/sponsor-list/sponsor-list';
import { SponsorForm } from './pages/sponsors/sponsor-form/sponsor-form';
import { SponsorViewComponent } from './pages/sponsors/sponsor-view/sponsor-view';

import { FeedbackList } from './pages/feedback/feedback-list/feedback-list';
import { FeedbackForm } from './pages/feedback/feedback-form/feedback-form';

import { NotificationList } from './pages/notifications/notification-list/notification-list';
import { NotificationForm } from './pages/notifications/notification-form/notification-form';
import { Report } from './pages/reports/report/report';
import { Profile } from './pages/profile/profile';
import { ProfileEdit } from './pages/profile-edit/profile-edit';
import { ChangePassword } from './pages/change-password/change-password';
import { GameList } from './pages/games/game-list/game-list';
import { GameForm } from './pages/games/game-form/game-form';
import { GameDetails } from './pages/games/game-details/game-details';
import { TeamList } from './pages/team/team-list/team-list';
import { TeamForm } from './pages/team/team-form/team-form';
import { TeamDetails } from './pages/team/team-details/team-details';
import { TeammemberList } from './pages/teammember/teammember-list/teammember-list';
import { TeammemberForm } from './pages/teammember/teammember-form/teammember-form';
import { TeammemberDetails } from './pages/teammember/teammember-details/teammember-details';
import { MatchList } from './pages/matches/match-list/match-list';
import { MatchForm } from './pages/matches/match-form/match-form';
import { MatchDetails } from './pages/matches/match-details/match-details';
import { ScoreDetails } from './pages/score/score-details/score-details';
import { ScoreForm } from './pages/score/score-form/score-form';
import { ScoreList } from './pages/score/score-list/score-list';
import { CertificateList } from './pages/certificate/certificate-list/certificate-list';
import { CertificateForm } from './pages/certificate/certificate-form/certificate-form';
import { CertificateDetails } from './pages/certificate/certificate-details/certificate-details';
import { UserLayout } from './layout/user-layout/user-layout';
import { UserProfile } from './pages/user-profile/user-profile';
import { UserCertificates } from './pages/user/user-certificates/user-certificates';
import { UserEvents } from './pages/user/user-events/user-events';
import { UserGames } from './pages/user/user-games/user-games';
import { UserAnnouncements } from './pages/user/user-announcements/user-announcements';
import { UserGallery } from './pages/user/user-gallery/user-gallery';
import { UserContact } from './pages/user/user-contact/user-contact';
import { UserNotifications } from './pages/user/user-notifications/user-notifications';
import { UserTeam } from './pages/user/user-team/user-team';
import { UserMatches } from './pages/user/user-matches/user-matches';
import { UserRegistrations } from './pages/user/user-registrations/user-registrations';
import { ContactList } from './pages/contact/contact-list/contact-list';

export const routes: Routes = [

  // =========================================
  // Splash
  // =========================================

  {
    path: '',
    component: Splash
  },

  // =========================================
  // Authentication
  // =========================================

  {
    path: 'login',
    component: Login
  },

  {
    path: 'register',
    component: Register
  },

  {
    path: 'forgot-password',
    component: ForgotPassword
  },

  {
    path: 'reset-password',
    component: ResetPassword
  },

  // =========================================
  // ADMIN
  // =========================================

  {
    path: 'admin',
    component: AdminLayout,
    canActivate: [authGuard, adminGuard],
    children: [

      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },

      {
        path: 'dashboard',
        component: AdminDashboard
      },

      {
      path: 'profile',
      component: Profile
    },

    {
      path: 'profile/edit',
      component: ProfileEdit
    },

    {
      path: 'change-password',
      component: ChangePassword
    },




      {
        path: 'calendar',
        loadComponent: () =>
          import('./admin/calendar/calendar')
            .then(c => c.Calendar)
      },

      // ---------------- Announcements ----------------

      {
        path: 'announcements',
        component: AnnouncementList
      },

      {
        path: 'announcements/add',
        component: AnnouncementForm
      },

      {
        path: 'announcements/edit/:id',
        component: AnnouncementForm
      },

      // ---------------- Events ----------------

      {
        path: 'events',
        component: EventList
      },

      {
        path: 'events/add',
        component: EventForm
      },

      {
        path: 'events/edit/:id',
        component: EventForm
      },

      {
        path: 'events/:id',
        component: EventDetails
      },

      // ---------------- Volunteers ----------------

      {
        path: 'volunteers',
        component: VolunteerList
      },

      // ---------------- Gallery ----------------

      {
        path: 'gallery',
        component: GalleryList
      },

      {
        path: 'gallery/add',
        component: GalleryForm
      },

      {
        path: 'gallery/edit/:id',
        component: GalleryForm
      },

      {
        path: 'gallery/categories',
        component: GalleryCategory
      },

      // ---------------- Sponsors ----------------

      {
        path: 'sponsors',
        component: SponsorList
      },

      {
        path: 'sponsors/add',
        component: SponsorForm
      },

      {
        path: 'sponsors/edit/:id',
        component: SponsorForm
      },

      // ---------------- Feedback ----------------

      {
        path: 'feedback',
        component: FeedbackList
      },

      // ---------------- Contact ----------------

      {
        path: 'contact',
        component: ContactList
      },

      // ---------------- Notifications ----------------

      {
        path: 'notifications',
        component: NotificationList
      },

      {
        path: 'notifications/add',
        component: NotificationForm
      },

      {
        path: 'reports',
        component: Report
      },

      {
        path: 'games',
        component: GameList,
      },

      {
        path: 'games/add',
        component: GameForm,
      },

      {
        path: 'games/edit/:id',
        component: GameForm,
      },

      {
        path: 'games/:id',
        component: GameDetails,
      },

      {
  path: 'teams',
  component: TeamList,

},
{
  path: 'teams/add',
  component: TeamForm,

},
{
  path: 'teams/edit/:id',
  component: TeamForm,

},
{
  path: 'teams/:id',
  component: TeamDetails,

},

{
  path: 'team-members',
  component: TeammemberList
},
{
  path: 'team-members/add',
  component: TeammemberForm
},
{
  path: 'team-members/edit/:id',
  component: TeammemberForm
},
{
  path: 'team-members/:id',
  component: TeammemberDetails
},

{
  path: 'matches',
  component: MatchList,

},
{
  path: 'matches/add',
  component: MatchForm,

},
{
  path: 'matches/edit/:id',
  component: MatchForm,

},
{
  path: 'matches/:id',
  component: MatchDetails,

},

{
  path: 'scores',
  component: ScoreList,

},
{
  path: 'scores/add',
  component: ScoreForm,

},
{
  path: 'scores/edit/:id',
  component: ScoreForm,

},
{
  path: 'scores/:id',
  component: ScoreDetails,

},
{
  path: 'certificates',
  component: CertificateList,
},
{
  path: 'certificates/add',
  component: CertificateForm,
},
{
  path: 'certificates/:id',
  component: CertificateDetails,
}



    ]
  },

  // =========================================
  // USER (Temporary)
  // =========================================

  {
    path: 'user',
    component: UserLayout,
    canActivate: [authGuard, userGuard],
    children: [

      {
        path: 'dashboard',
        component: UserDashboard
      },

      {
        path: 'profile',
        component: UserProfile
      },


      {
        path: 'profile/edit',
        component: ProfileEdit
      },

      {
        path: 'change-password',
        component: ChangePassword
      },

      {
        path: 'certificates',
        component: UserCertificates
      },

      {
        path: 'events',
        component: UserEvents
      },

      {
        path: 'games',
        component: UserGames
      },

      {
        path: 'sponsors',
        component: SponsorViewComponent,
      },

      {
        path: 'announcements',
        component: UserAnnouncements,
      },

      {
        path: 'gallery',
        component: UserGallery,
      },

      {
        path: 'contact',
        component: UserContact,
      },

      {
        path: 'notifications',
        component: UserNotifications,
      },

      {
        path: 'team',
        component: UserTeam,
      },

      {
        path: 'team/:id',
        component: UserTeam,
      },

      {
        path: 'matches',
        component: UserMatches,
      },

      {
        path: 'registrations',
        component: UserRegistrations,
      },

      {
        path: 'volunteer',
        component: VolunteerCard,
      },

      {
        path: 'volunteer/apply',
        component: VolunteerApply,
      },

      {
        path: 'my-volunteer',
        component: MyVolunteer,
      },

      {
        path: 'feedback',
        component: FeedbackForm,
      },

  {
    path: 'dashboard/volunteer',
    component: VolunteerCard,

  },

  {
    path: 'dashboard/volunteer/apply',
    component: VolunteerApply,

  },


    ]
  },



  // =========================================
  // 404
  // =========================================

  {
    path: '**',
    redirectTo: ''
  }

];
