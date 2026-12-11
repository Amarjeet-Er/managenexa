import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';

import { AuthService } from '../auth/services/auth.service';
import { API_BASE_URL } from '../core/api-endpoints';
import { ToastService } from '../shared/services/toast.service';

export interface LiveRoomJoinInfo {
  roomId: string;
  hostUserId: string;
  isHost: boolean;
  myUserId: string;
  myName: string;
  status: string;
  startedAt?: number | null;
  endsAt?: number | null;
  durationMinutes?: number;
  title: string;
  subject: string;
  teacher?: { id: string; fullName: string; email: string };
  academicUnit?: { id: string; name: string };
}

export interface LiveParticipant {
  userId: string;
  fullName: string;
  role: string;
  isHost: boolean;
  micEnabled: boolean;
  camEnabled: boolean;
  handRaised: boolean;
  screenSharing: boolean;
}

export interface LiveChatItem {
  id: number;
  userId: string;
  fullName: string;
  isHost: boolean;
  message: string;
  createdAt: string;
}

interface RoomStatePayload {
  roomId: string;
  status: string;
  hostUserId: string;
  startedAt?: number | null;
  endsAt?: number | null;
  durationMinutes?: number;
  participants: LiveParticipant[];
  chat: LiveChatItem[];
}

interface SignalPayload {
  id: number;
  fromUserId: string;
  toUserId: string;
  type: 'offer' | 'answer' | 'ice';
  payload: Record<string, unknown>;
}

@Component({
  selector: 'app-live-classroom-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="mz-lc-overlay" role="dialog" aria-modal="true" aria-label="In-App Live Classroom">
      <!-- Top Studio Header -->
      <header class="mz-lc-header">
        <div class="mz-lc-head-left">
          <span class="mz-lc-live-pill">
            <span class="mz-lc-dot"></span>
            {{ isHospitalMode() ? 'LIVE MEETING' : 'LIVE CLASS' }}
          </span>
          <div class="mz-lc-title-wrap">
            <h2>{{ room.title }}</h2>
            <span>
              {{ room.subject }}
              @if (room.academicUnit?.name) { &bull; {{ room.academicUnit.name }} }
              &bull; Host: {{ room.teacher?.fullName || (isHospitalMode() ? 'Host' : 'Teacher') }}
            </span>
          </div>
        </div>

        <div class="mz-lc-head-right">
          @if (isRecording()) {
            <span class="mz-lc-rec-pill" title="Recording class for students">
              <span class="mz-lc-rec-dot"></span>
              REC
            </span>
          }
          @if (remainingLabel(); as timerText) {
            <span class="mz-lc-timer-pill" [class.is-warning]="isLowTime()">
              ⏱ {{ timerText }} / {{ durationMinutes() }}m
            </span>
          }
          <span class="mz-lc-count-pill">
            {{ participants().length }} Active ({{ studentParticipants().length }} {{ isHospitalMode() ? 'Staff' : ('Student' + (studentParticipants().length === 1 ? '' : 's')) }})
          </span>
          @if (room.isHost) {
            <button type="button" class="mz-lc-btn-end" (click)="endClassForAll()">{{ isHospitalMode() ? 'End Meeting' : 'End Class' }}</button>
          }
          <button type="button" class="mz-lc-btn-leave" (click)="leaveClass()">Leave</button>
        </div>
      </header>

      <!-- Diagnostic / Raised Hand Alerts -->
      @if (syncError(); as err) {
        <div class="mz-lc-alert is-error">{{ err }}</div>
      }
      @if (raisedHandStudents().length > 0) {
        <div class="mz-lc-alert is-hand">
          ✋
          @for (s of raisedHandStudents(); track s.userId; let last = $last) {
            <strong>{{ s.fullName }}</strong>{{ last ? '' : ', ' }}
          }
          raised {{ raisedHandStudents().length === 1 ? 'a hand' : 'hands' }}!
        </div>
      }

      <!-- Main Stage + Sidebar -->
      <div class="mz-lc-body">
        <main class="mz-lc-stage">
          <!-- Host / Teacher Featured Stage -->
          <div class="mz-lc-host-stage">
            @if (hostParticipant(); as host) {
              <div class="mz-lc-video-card is-host">
                @if (host.userId === room.myUserId) {
                  <video
                    [srcObject]="localPreviewStream()"
                    autoplay
                    [muted]="true"
                    playsinline
                    [class.is-hidden]="!camEnabled() && !screenSharing()"
                  ></video>
                } @else {
                  <video
                    [srcObject]="remoteStreams()[host.userId] ?? null"
                    autoplay
                    playsinline
                    [class.is-hidden]="!remoteStreams()[host.userId] || (!host.camEnabled && !host.screenSharing) || peerStates()[host.userId] !== 'connected'"
                  ></video>
                  @if ((host.camEnabled || host.screenSharing) && peerStates()[host.userId] !== 'connected' && remoteFrames()[host.userId]; as relaySrc) {
                    <img [src]="relaySrc" alt="Host stream" class="mz-lc-relay-img" />
                  }
                }

                @if (
                  (host.userId === room.myUserId && !camEnabled() && !screenSharing()) ||
                  (host.userId !== room.myUserId && (!host.camEnabled && !host.screenSharing || (!remoteFrames()[host.userId] && (!remoteStreams()[host.userId] || peerStates()[host.userId] !== 'connected'))))
                ) {
                  <div class="mz-lc-avatar-fallback">
                    <div class="mz-lc-avatar-circle is-host">{{ getInitials(host.fullName) }}</div>
                    <span>{{ host.fullName }}</span>
                    <small>
                      @if (host.userId !== room.myUserId && (host.camEnabled || host.screenSharing)) {
                        Connecting video stream ({{ peerStates()[host.userId] || 'connecting' }})...
                      } @else if (host.screenSharing) {
                        Sharing Screen...
                      } @else {
                        Host Camera Off
                      }
                    </small>
                  </div>
                }

                <div class="mz-lc-tile-bar">
                  <span class="mz-lc-host-tag">HOST &bull; TEACHER</span>
                  <span class="mz-lc-name">{{ host.fullName }} {{ host.userId === room.myUserId ? '(You)' : '' }}</span>
                  <span class="mz-lc-mic-badge" [class.is-muted]="!host.micEnabled">
                    {{ host.micEnabled ? 'Mic On' : 'Muted' }}
                  </span>
                </div>
              </div>
            } @else {
              <div class="mz-lc-video-card is-host is-waiting">
                <div class="mz-lc-avatar-fallback">
                  <div class="mz-lc-avatar-circle is-host">{{ getInitials(room.teacher?.fullName || 'T') }}</div>
                  @if (room.status === 'LIVE') {
                    <span>{{ room.teacher?.fullName || 'Teacher' }} (Host)</span>
                    <small>Live session active &bull; Audio/Video connecting...</small>
                  } @else {
                    <span>Waiting for Host ({{ room.teacher?.fullName || 'Teacher' }})</span>
                    <small>Class will start as soon as the teacher joins</small>
                  }
                </div>
              </div>
            }
          </div>

          <!-- Students Grid (Supports 1 or Multiple Students) -->
          @if (studentParticipants().length > 0) {
            <div class="mz-lc-students-grid">
              @for (st of studentParticipants(); track st.userId) {
                <div class="mz-lc-video-card is-student" [class.has-hand]="st.handRaised">
                  @if (st.userId === room.myUserId) {
                    <video
                      [srcObject]="localPreviewStream()"
                      autoplay
                      [muted]="true"
                      playsinline
                      [class.is-hidden]="!camEnabled()"
                    ></video>
                  } @else {
                    <video
                      [srcObject]="remoteStreams()[st.userId] ?? null"
                      autoplay
                      playsinline
                      [class.is-hidden]="!remoteStreams()[st.userId] || !st.camEnabled || peerStates()[st.userId] !== 'connected'"
                    ></video>
                    @if (st.camEnabled && peerStates()[st.userId] !== 'connected' && remoteFrames()[st.userId]; as stRelaySrc) {
                      <img [src]="stRelaySrc" alt="Student stream" class="mz-lc-relay-img" />
                    }
                  }

                  @if (
                    (st.userId === room.myUserId && !camEnabled()) ||
                    (st.userId !== room.myUserId && (!st.camEnabled || (!remoteFrames()[st.userId] && (!remoteStreams()[st.userId] || peerStates()[st.userId] !== 'connected'))))
                  ) {
                    <div class="mz-lc-avatar-fallback is-compact">
                      <div class="mz-lc-avatar-circle">{{ getInitials(st.fullName) }}</div>
                    </div>
                  }

                  <div class="mz-lc-tile-bar">
                    <span class="mz-lc-name">{{ st.fullName }} {{ st.userId === room.myUserId ? '(You)' : '' }}</span>
                    @if (st.handRaised) {
                      <span class="mz-lc-hand-pill">✋ Hand Raised</span>
                    }
                    <span class="mz-lc-mic-badge" [class.is-muted]="!st.micEnabled">
                      {{ st.micEnabled ? 'On' : 'Muted' }}
                    </span>
                  </div>
                </div>
              }
            </div>
          } @else {
            <div class="mz-lc-waiting-strip">
              @if (isHospitalMode()) {
                Waiting for invited staff to join. Invited employees can click <strong>Join Live Camera</strong> from their Meetings list.
              } @else {
                No students have joined yet. Students enrolled in this class can click <strong>Join Class</strong> from their dashboard.
              }
            </div>
          }
        </main>

        <!-- Right Sidebar: Chat & Participants -->
        @if (sidebarOpen()) {
          <aside class="mz-lc-sidebar">
            <div class="mz-lc-side-tabs">
              <button type="button" [class.is-active]="sideTab() === 'chat'" (click)="sideTab.set('chat')">
                Chat ({{ chatMessages().length }})
              </button>
              <button type="button" [class.is-active]="sideTab() === 'people'" (click)="sideTab.set('people')">
                People ({{ participants().length }})
              </button>
            </div>

            @if (sideTab() === 'chat') {
              <div class="mz-lc-chat-list">
                @for (msg of chatMessages(); track msg.id) {
                  <div class="mz-lc-chat-msg" [class.is-host]="msg.isHost" [class.is-self]="msg.userId === room.myUserId">
                    <div class="mz-lc-chat-meta">
                      <strong>{{ msg.fullName }}{{ msg.userId === room.myUserId ? ' (You)' : '' }}</strong>
                      <span class="mz-lc-mini-role" [class.is-host]="msg.isHost">
                        {{ isHospitalMode() ? (msg.isHost ? 'Host' : 'Staff') : (msg.isHost ? 'Teacher' : 'Student') }}
                      </span>
                      <span class="mz-lc-chat-time">{{ formatChatTime(msg.createdAt) }}</span>
                    </div>
                    <p>{{ msg.message }}</p>
                  </div>
                } @empty {
                  <p class="mz-lc-empty-side">No messages yet. Say hello to start the discussion.</p>
                }
              </div>

              <form class="mz-lc-chat-form" (ngSubmit)="sendChat()">
                <input
                  type="text"
                  name="chatInput"
                  [(ngModel)]="chatText"
                  placeholder="Type a message..."
                  autocomplete="off"
                />
                <button type="submit">Send</button>
              </form>
            } @else {
              <div class="mz-lc-people-list">
                @for (p of participants(); track p.userId) {
                  <div class="mz-lc-person-row">
                    <div class="mz-lc-person-info">
                      <span class="mz-lc-person-avatar" [class.is-host]="p.isHost">{{ getInitials(p.fullName) }}</span>
                      <div>
                        <strong>{{ p.fullName }} {{ p.userId === room.myUserId ? '(You)' : '' }}</strong>
                        <small>{{ isHospitalMode() ? (p.isHost ? 'Host • ' + p.role : p.role) : (p.isHost ? 'Host • Teacher' : 'Student') }}</small>
                      </div>
                    </div>
                    <div class="mz-lc-person-flags">
                      @if (p.handRaised) {
                        <span class="mz-lc-hand-pill">✋ Hand</span>
                      }
                      <span class="mz-lc-mic-badge" [class.is-muted]="!p.micEnabled">
                        {{ p.micEnabled ? 'Mic' : 'Muted' }}
                      </span>
                    </div>
                  </div>
                }
              </div>
            }
          </aside>
        }
      </div>

      <!-- Bottom Controls Bar -->
      <footer class="mz-lc-controls">
        <button type="button" class="mz-lc-ctrl-btn" [class.is-off]="!micEnabled()" (click)="toggleMic()">
          {{ micEnabled() ? 'Mute Mic' : 'Unmute Mic' }}
        </button>
        <button type="button" class="mz-lc-ctrl-btn" [class.is-off]="!camEnabled()" (click)="toggleCam()">
          {{ camEnabled() ? 'Stop Camera' : 'Start Camera' }}
        </button>
        @if (room.isHost) {
          <button type="button" class="mz-lc-ctrl-btn" [class.is-active]="screenSharing()" (click)="toggleScreenShare()">
            {{ screenSharing() ? 'Stop Share' : 'Share Screen' }}
          </button>
        } @else {
          <button type="button" class="mz-lc-ctrl-btn" [class.is-active]="handRaised()" (click)="toggleHand()">
            {{ handRaised() ? 'Lower Hand ✋' : 'Raise Hand ✋' }}
          </button>
        }
        <button type="button" class="mz-lc-ctrl-btn" (click)="toggleFullscreen()">
          {{ isFullscreen() ? 'Exit Fullscreen' : 'Fullscreen' }}
        </button>
        <button type="button" class="mz-lc-ctrl-btn" (click)="sidebarOpen.set(!sidebarOpen())">
          {{ sidebarOpen() ? 'Hide Panel' : 'Chat & People' }}
        </button>
      </footer>
    </div>
  `,
  styles: [`
    .mz-lc-overlay {
      position: fixed;
      inset: 0;
      z-index: 9999;
      display: flex;
      flex-direction: column;
      background: #070d1f;
      color: #f8fafc;
      font-family: var(--mn-font-sans, Inter, sans-serif);
    }
    .mz-lc-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding: 14px 22px;
      background: rgba(15, 23, 42, 0.92);
      border-bottom: 1px solid rgba(148, 163, 184, 0.16);
      flex-wrap: wrap;
    }
    .mz-lc-head-left { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; }
    .mz-lc-live-pill {
      display: inline-flex; align-items: center; gap: 8px;
      padding: 6px 14px; border-radius: 999px;
      background: linear-gradient(135deg, rgba(16, 185, 129, 0.22), rgba(5, 150, 105, 0.14));
      border: 1px solid rgba(16, 185, 129, 0.55);
      color: #6ee7b7; font-size: 11px; font-weight: 800; letter-spacing: 0.06em;
      box-shadow: 0 0 18px rgba(16, 185, 129, 0.22);
    }
    .mz-lc-dot {
      width: 9px; height: 9px; border-radius: 50%; background: #10b981;
      animation: mzLivePulse 1.6s ease-in-out infinite;
    }
    .mz-lc-rec-pill {
      display: inline-flex; align-items: center; gap: 7px;
      padding: 5px 12px; border-radius: 999px;
      background: rgba(239, 68, 68, 0.16); border: 1px solid rgba(239, 68, 68, 0.45);
      color: #fca5a5; font-size: 11px; font-weight: 700; letter-spacing: 0.05em;
    }
    .mz-lc-rec-dot {
      width: 8px; height: 8px; border-radius: 50%; background: #ef4444;
      animation: mzRecPulse 1.4s ease-in-out infinite;
    }
    @keyframes mzLivePulse {
      0%, 100% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.65); transform: scale(1); }
      50% { box-shadow: 0 0 0 6px rgba(16, 185, 129, 0); transform: scale(1.12); }
    }
    @keyframes mzRecPulse {
      0%, 100% { opacity: 1; box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.6); }
      50% { opacity: 0.65; box-shadow: 0 0 0 5px rgba(239, 68, 68, 0); }
    }
    .mz-lc-title-wrap h2 { margin: 0; font-size: 17px; font-weight: 700; color: #ffffff; }
    .mz-lc-title-wrap span { font-size: 12.5px; color: #94a3b8; }
    .mz-lc-head-right { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
    .mz-lc-timer-pill {
      padding: 6px 12px; border-radius: 999px;
      background: rgba(16, 185, 129, 0.16); border: 1px solid rgba(16, 185, 129, 0.35);
      color: #6ee7b7; font-size: 12px; font-weight: 700; font-variant-numeric: tabular-nums;
    }
    .mz-lc-timer-pill.is-warning {
      background: rgba(245, 158, 11, 0.2); border-color: rgba(245, 158, 11, 0.45); color: #fde68a;
    }
    .mz-lc-count-pill {
      padding: 6px 12px; border-radius: 999px;
      background: rgba(59, 130, 246, 0.14); border: 1px solid rgba(59, 130, 246, 0.3);
      color: #93c5fd; font-size: 12px; font-weight: 600;
    }
    .mz-lc-btn-leave, .mz-lc-btn-end {
      padding: 8px 16px; border-radius: 10px; font-size: 13px; font-weight: 600; cursor: pointer; border: none;
    }
    .mz-lc-btn-leave { background: rgba(148, 163, 184, 0.16); color: #f8fafc; }
    .mz-lc-btn-end { background: #dc2626; color: #ffffff; }
    .mz-lc-alert {
      padding: 9px 20px; font-size: 13px; text-align: center; font-weight: 600;
    }
    .mz-lc-alert.is-error {
      background: rgba(239, 68, 68, 0.18); border-bottom: 1px solid rgba(239, 68, 68, 0.45); color: #fecaca;
    }
    .mz-lc-alert.is-hand {
      background: rgba(245, 158, 11, 0.18); border-bottom: 1px solid rgba(245, 158, 11, 0.45); color: #fde68a;
    }
    .mz-lc-body {
      flex: 1; min-height: 0; display: grid; grid-template-columns: minmax(0, 1fr) 320px;
    }
    @media (max-width: 900px) { .mz-lc-body { grid-template-columns: 1fr; } }
    .mz-lc-stage {
      padding: 18px; display: flex; flex-direction: column; gap: 16px; overflow-y: auto;
    }
    .mz-lc-host-stage { flex: 1; min-height: 280px; display: flex; }
    .mz-lc-video-card {
      position: relative; width: 100%; border-radius: 16px; overflow: hidden;
      background: #0f172a; border: 1px solid rgba(148, 163, 184, 0.2);
      display: flex; align-items: center; justify-content: center;
    }
    .mz-lc-video-card.is-host {
      min-height: 300px;
      border-color: rgba(16, 185, 129, 0.5);
      box-shadow: 0 0 28px rgba(16, 185, 129, 0.12), inset 0 0 0 1px rgba(16, 185, 129, 0.12);
    }
    .mz-lc-video-card.is-student { height: 175px; }
    .mz-lc-video-card.has-hand { border-color: #f59e0b; box-shadow: 0 0 0 2px rgba(245, 158, 11, 0.35); }
    .mz-lc-video-card video { width: 100%; height: 100%; object-fit: cover; border-radius: 12px; }
    .mz-lc-video-card video.is-hidden { opacity: 0; position: absolute; width: 1px; height: 1px; pointer-events: none; }
    .mz-lc-relay-img { width: 100%; height: 100%; object-fit: cover; display: block; border-radius: 12px; }
    .mz-lc-avatar-fallback {
      display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; padding: 16px;
    }
    .mz-lc-avatar-fallback span { font-weight: 600; font-size: 15px; color: #e2e8f0; }
    .mz-lc-avatar-fallback small { font-size: 12px; color: #94a3b8; }
    .mz-lc-avatar-circle {
      width: 56px; height: 56px; border-radius: 50%;
      background: linear-gradient(135deg, #2563eb, #6d28d9);
      display: flex; align-items: center; justify-content: center;
      font-size: 20px; font-weight: 800; color: #fff;
    }
    .mz-lc-avatar-circle.is-host { width: 76px; height: 76px; font-size: 26px; }
    .mz-lc-tile-bar {
      position: absolute; left: 10px; right: 10px; bottom: 10px;
      display: flex; align-items: center; gap: 8px;
      padding: 6px 10px; border-radius: 10px;
      background: rgba(7, 13, 31, 0.78); backdrop-filter: blur(8px);
      font-size: 12px;
    }
    .mz-lc-host-tag {
      padding: 2px 7px; border-radius: 6px; background: #0077ff; color: #fff; font-size: 10px; font-weight: 700;
    }
    .mz-lc-name { font-weight: 600; color: #f8fafc; margin-right: auto; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .mz-lc-mic-badge {
      padding: 2px 8px; border-radius: 999px; background: rgba(16, 185, 129, 0.2); color: #6ee7b7; font-size: 11px; font-weight: 600;
    }
    .mz-lc-mic-badge.is-muted { background: rgba(239, 68, 68, 0.2); color: #fca5a5; }
    .mz-lc-hand-pill {
      padding: 2px 8px; border-radius: 999px; background: rgba(245, 158, 11, 0.25); color: #fde68a; font-size: 11px; font-weight: 700;
    }
    .mz-lc-students-grid {
      display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 12px;
    }
    .mz-lc-waiting-strip {
      padding: 12px 16px; border-radius: 12px;
      background: rgba(15, 23, 42, 0.7); border: 1px dashed rgba(148, 163, 184, 0.28);
      color: #94a3b8; font-size: 13px; text-align: center;
    }
    .mz-lc-sidebar {
      display: flex; flex-direction: column; min-height: 0;
      background: #0b1329; border-left: 1px solid rgba(148, 163, 184, 0.16);
    }
    .mz-lc-side-tabs {
      display: grid; grid-template-columns: 1fr 1fr; border-bottom: 1px solid rgba(148, 163, 184, 0.16);
    }
    .mz-lc-side-tabs button {
      padding: 12px; background: transparent; border: none; color: #94a3b8; font-weight: 600; font-size: 13px; cursor: pointer;
    }
    .mz-lc-side-tabs button.is-active {
      color: #ffffff; border-bottom: 2px solid #0077ff; background: rgba(0, 119, 255, 0.08);
    }
    .mz-lc-chat-list, .mz-lc-people-list {
      flex: 1; overflow-y: auto; padding: 14px; display: flex; flex-direction: column; gap: 10px;
    }
    .mz-lc-chat-msg {
      padding: 10px 12px; border-radius: 12px; background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(148, 163, 184, 0.12);
    }
    .mz-lc-chat-msg.is-host { background: rgba(0, 119, 255, 0.14); border-color: rgba(0, 119, 255, 0.28); }
    .mz-lc-chat-msg.is-self { border-color: rgba(139, 92, 246, 0.35); }
    .mz-lc-chat-meta { display: flex; align-items: center; gap: 6px; font-size: 12px; margin-bottom: 4px; color: #e2e8f0; flex-wrap: wrap; }
    .mz-lc-mini-role {
      padding: 1px 6px; border-radius: 4px; background: rgba(148, 163, 184, 0.22); color: #cbd5e1; font-size: 10px; font-weight: 700;
    }
    .mz-lc-mini-role.is-host { background: #0077ff; color: #fff; }
    .mz-lc-chat-time { margin-left: auto; font-size: 10.5px; color: #64748b; }
    .mz-lc-chat-msg p { margin: 0; font-size: 13px; color: #f8fafc; line-height: 1.4; }
    .mz-lc-empty-side { color: #64748b; font-size: 13px; text-align: center; margin-top: 24px; }
    .mz-lc-chat-form {
      display: flex; gap: 8px; padding: 12px; border-top: 1px solid rgba(148, 163, 184, 0.16);
    }
    .mz-lc-chat-form input {
      flex: 1; padding: 9px 12px; border-radius: 10px; border: 1px solid rgba(148, 163, 184, 0.25);
      background: #0f172a; color: #ffffff; font-size: 13px;
    }
    .mz-lc-chat-form button {
      padding: 9px 16px; border-radius: 10px; border: none; background: #0077ff; color: #fff; font-weight: 600; cursor: pointer;
    }
    .mz-lc-person-row {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      padding: 8px 10px; border-radius: 10px; background: rgba(255, 255, 255, 0.04);
    }
    .mz-lc-person-info { display: flex; align-items: center; gap: 10px; }
    .mz-lc-person-info strong { display: block; font-size: 13px; color: #f8fafc; }
    .mz-lc-person-info small { font-size: 11px; color: #94a3b8; }
    .mz-lc-person-avatar {
      width: 32px; height: 32px; border-radius: 50%; background: #334155;
      display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; color: #fff;
    }
    .mz-lc-person-avatar.is-host { background: #0077ff; }
    .mz-lc-person-flags { display: flex; align-items: center; gap: 6px; }
    .mz-lc-controls {
      display: flex; align-items: center; justify-content: center; gap: 12px; flex-wrap: wrap;
      padding: 14px 20px; background: rgba(15, 23, 42, 0.96);
      border-top: 1px solid rgba(148, 163, 184, 0.16);
    }
    .mz-lc-ctrl-btn {
      padding: 10px 18px; border-radius: 12px; border: 1px solid rgba(148, 163, 184, 0.25);
      background: rgba(255, 255, 255, 0.08); color: #f8fafc; font-size: 13px; font-weight: 600; cursor: pointer;
      transition: transform 0.18s ease, background-color 0.18s ease, border-color 0.18s ease;
    }
    .mz-lc-ctrl-btn:hover { transform: translateY(-1px); background: rgba(255, 255, 255, 0.14); }
    .mz-lc-ctrl-btn.is-off { background: rgba(239, 68, 68, 0.18); border-color: rgba(239, 68, 68, 0.45); color: #fca5a5; }
    .mz-lc-ctrl-btn.is-active { background: #10b981; border-color: #10b981; color: #052e16; font-weight: 700; }
  `],
})
export class LiveClassroomModalComponent implements OnInit, OnDestroy {
  @Input({ required: true }) room!: LiveRoomJoinInfo;
  @Input() apiBasePrefix = '/education/live-classes';
  @Output() closed = new EventEmitter<{ ended?: boolean }>();

  readonly participants = signal<LiveParticipant[]>([]);
  readonly chatMessages = signal<LiveChatItem[]>([]);
  readonly micEnabled = signal(false);
  readonly camEnabled = signal(false);
  readonly handRaised = signal(false);
  readonly screenSharing = signal(false);
  readonly sidebarOpen = signal(true);
  readonly sideTab = signal<'chat' | 'people'>('chat');
  readonly syncError = signal<string | null>(null);
  readonly localPreviewStream = signal<MediaStream | null>(null);
  readonly remoteStreams = signal<Record<string, MediaStream>>({});
  readonly remoteFrames = signal<Record<string, string>>({});
  readonly peerStates = signal<Record<string, string>>({});
  readonly durationMinutes = signal(60);
  readonly remainingLabel = signal<string | null>(null);
  readonly isLowTime = signal(false);
  readonly isRecording = signal(false);
  readonly isFullscreen = signal(false);

  chatText = '';

  private endsAtMs: number | null = null;
  private localStream: MediaStream | null = null;
  private screenStream: MediaStream | null = null;
  private mediaRecorder: MediaRecorder | null = null;
  private recordedChunks: BlobPart[] = [];
  private recordingUploaded = false;
  private readonly peers = new Map<string, RTCPeerConnection>();
  private readonly pendingIce = new Map<string, RTCIceCandidateInit[]>();
  private streamAbort: AbortController | null = null;
  private countdownTimer: ReturnType<typeof setInterval> | null = null;
  private frameRelayTimer: ReturnType<typeof setInterval> | null = null;
  private relayVideoEl: HTMLVideoElement | null = null;
  private relayCanvas: HTMLCanvasElement | null = null;
  private isDestroyed = false;

  constructor(
    private readonly http: HttpClient,
    private readonly authService: AuthService,
    private readonly toast: ToastService,
  ) { }

  async ngOnInit(): Promise<void> {
    this.durationMinutes.set(this.room.durationMinutes ?? 60);
    if (this.room.endsAt) {
      this.endsAtMs = this.room.endsAt;
    }
    const localRole = this.isHospitalMode()
      ? (this.authService.currentUser()?.roleLabel || this.authService.currentUser()?.role || 'Staff')
      : (this.room.isHost ? 'TEACHER' : 'STUDENT');
    this.participants.set([
      {
        userId: this.room.myUserId,
        fullName: this.room.myName || localRole,
        role: localRole,
        isHost: this.room.isHost,
        micEnabled: this.room.isHost,
        camEnabled: this.room.isHost,
        handRaised: false,
        screenSharing: false,
      },
    ]);

    this.startLocalCountdown();
    await this.initLocalMedia();
    if (this.room.isHost && !this.isHospitalMode()) {
      this.startHostRecording();
    }
    void this.connectSseStream();
    this.startFrameRelayLoop();
  }

  ngOnDestroy(): void {
    this.isDestroyed = true;
    this.streamAbort?.abort();
    if (this.countdownTimer) clearInterval(this.countdownTimer);
    if (this.frameRelayTimer) clearInterval(this.frameRelayTimer);
    for (const pc of this.peers.values()) pc.close();
    this.peers.clear();
    this.pendingIce.clear();
    this.remoteStreams.set({});
    this.localStream?.getTracks().forEach((t) => t.stop());
    this.screenStream?.getTracks().forEach((t) => t.stop());
    void firstValueFrom(
      this.http.post(`${API_BASE_URL}${this.apiBasePrefix}/${this.room.roomId}/room/leave`, {}),
    ).catch(() => undefined);
  }

  isHospitalMode(): boolean {
    return this.apiBasePrefix !== '/education/live-classes';
  }

  hostParticipant(): LiveParticipant | undefined {
    return this.participants().find(
      (p) => p.isHost || p.userId === this.room.hostUserId || (!this.isHospitalMode() && p.role === 'TEACHER'),
    );
  }

  studentParticipants(): LiveParticipant[] {
    const host = this.hostParticipant();
    if (this.isHospitalMode()) {
      return this.participants().filter((p) => p.userId !== host?.userId);
    }
    return this.participants().filter((p) => p.userId !== host?.userId && !p.isHost && p.role !== 'TEACHER');
  }

  raisedHandStudents(): LiveParticipant[] {
    return this.studentParticipants().filter((s) => s.handRaised);
  }

  formatChatTime(iso: string): string {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  getInitials(name: string): string {
    return (
      name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((s) => s[0].toUpperCase())
        .join('') || 'U'
    );
  }

  private startLocalCountdown(): void {
    const updateClock = () => {
      if (!this.endsAtMs) {
        this.remainingLabel.set(null);
        return;
      }
      const diff = Math.max(0, this.endsAtMs - Date.now());
      const totalSec = Math.floor(diff / 1000);
      const hrs = Math.floor(totalSec / 3600);
      const mins = Math.floor((totalSec % 3600) / 60);
      const secs = totalSec % 60;
      const mm = String(mins).padStart(2, '0');
      const ss = String(secs).padStart(2, '0');
      this.remainingLabel.set(hrs > 0 ? `${hrs}:${mm}:${ss}` : `${mm}:${ss}`);
      this.isLowTime.set(totalSec <= 300);

      if (diff <= 0 && !this.isDestroyed) {
        if (this.countdownTimer) clearInterval(this.countdownTimer);
        if (this.room.isHost) {
          void this.stopAndUploadRecording().finally(() => {
            void firstValueFrom(
              this.http.patch(`${API_BASE_URL}${this.apiBasePrefix}/${this.room.roomId}/status`, { status: 'ENDED' }),
            ).catch(() => undefined);
          });
        }
        this.toast.info(`Class duration (${this.durationMinutes()}m) completed. Class ended.`);
        this.closed.emit({ ended: true });
      }
    };
    updateClock();
    this.countdownTimer = setInterval(updateClock, 1000);
  }

  private async connectSseStream(): Promise<void> {
    if (this.isDestroyed) return;
    this.streamAbort?.abort();
    this.streamAbort = new AbortController();
    const token = this.authService.getAccessToken();

    try {
      const response = await fetch(`${API_BASE_URL}${this.apiBasePrefix}/${this.room.roomId}/room/stream`, {
        method: 'GET',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          Accept: 'text/event-stream',
        },
        signal: this.streamAbort.signal,
      });

      if (!response.ok || !response.body) {
        if (response.status === 404) {
          this.syncError.set('Live classroom stream (404) not active yet — restart/redeploy backend to connect Teacher & Students.');
        } else {
          this.syncError.set(`Stream error (${response.status}): Unable to connect to live classroom.`);
        }
        return;
      }

      this.syncError.set(null);
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (!this.isDestroyed) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const chunks = buffer.split('\n\n');
        buffer = chunks.pop() ?? '';

        for (const chunk of chunks) {
          const dataLine = chunk
            .split('\n')
            .find((l) => l.startsWith('data:'));
          if (!dataLine) continue;
          const raw = dataLine.slice(5).trim();
          if (!raw) continue;
          try {
            const msg = JSON.parse(raw) as { event: string; data: unknown };
            await this.handleSseEvent(msg.event, msg.data);
          } catch {
            // ignore malformed event
          }
        }
      }
    } catch (err: any) {
      if (this.isDestroyed || err?.name === 'AbortError') return;
      setTimeout(() => {
        if (!this.isDestroyed) void this.connectSseStream();
      }, 3000);
    }
  }

  private async handleSseEvent(event: string, data: unknown): Promise<void> {
    if (event === 'state') {
      const state = data as RoomStatePayload;
      if (state.status === 'ENDED' || state.status === 'CANCELLED') {
        if (!this.isDestroyed) {
          this.toast.info(this.isHospitalMode() ? 'The meeting was ended by the host.' : 'The live class has ended.');
          this.closed.emit({ ended: true });
        }
        return;
      }
      if (state.endsAt) this.endsAtMs = state.endsAt;
      if (state.durationMinutes) this.durationMinutes.set(state.durationMinutes);
      if (state.participants?.length) {
        this.participants.set(state.participants);
      }
      if (state.chat) {
        this.chatMessages.set(state.chat);
      }

      const activeIds = new Set(state.participants.map((p) => p.userId));
      for (const [peerId, pc] of this.peers.entries()) {
        if (!activeIds.has(peerId)) {
          pc.close();
          this.peers.delete(peerId);
          this.pendingIce.delete(peerId);
          this.remoteStreams.update((prev) => {
            const copy = { ...prev };
            delete copy[peerId];
            return copy;
          });
        }
      }

      for (const p of state.participants) {
        if (p.userId === this.room.myUserId) continue;
        if (!this.peers.has(p.userId) && this.room.myUserId < p.userId) {
          await this.createOfferForPeer(p.userId);
        }
      }
    } else if (event === 'signal') {
      await this.handleSignal(data as SignalPayload);
    } else if (event === 'chat') {
      const msg = data as LiveChatItem;
      this.chatMessages.update((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
      this.scrollChatToBottom();
    } else if (event === 'ended') {
      const info = data as { status?: string; reason?: string };
      this.toast.info(info?.reason || `This live class has ${(info?.status || 'ended').toLowerCase()}.`);
      this.closed.emit({ ended: true });
    } else if (event === 'frame') {
      const frameData = data as { userId?: string; frame?: string };
      if (frameData.userId && frameData.frame && frameData.userId !== this.room.myUserId) {
        const uid = frameData.userId;
        const frame = frameData.frame;
        this.remoteFrames.update((prev) => ({ ...prev, [uid]: frame }));
      }
    } else if (event === 'ping') {
      const ping = data as { endsAt?: number | null };
      if (ping.endsAt) this.endsAtMs = ping.endsAt;
    }
  }

  private startFrameRelayLoop(): void {
    this.frameRelayTimer = setInterval(() => {
      if (this.isDestroyed) return;
      if (!this.camEnabled() && !this.screenSharing()) return;
      const others = this.participants().filter((p) => p.userId !== this.room.myUserId);
      if (others.length === 0) return;
      const allConnected = others.every((p) => this.peerStates()[p.userId] === 'connected');
      if (allConnected) return;

      const stream = this.screenStream ?? this.localStream;
      if (!stream || stream.getVideoTracks().length === 0) return;

      if (!this.relayVideoEl) {
        this.relayVideoEl = document.createElement('video');
        this.relayVideoEl.muted = true;
        this.relayVideoEl.playsInline = true;
      }
      if (this.relayVideoEl.srcObject !== stream) {
        this.relayVideoEl.srcObject = stream;
        void this.relayVideoEl.play().catch(() => undefined);
      }
      if (this.relayVideoEl.readyState < 2) return;

      if (!this.relayCanvas) {
        this.relayCanvas = document.createElement('canvas');
        this.relayCanvas.width = 320;
        this.relayCanvas.height = 180;
      }
      const ctx = this.relayCanvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(this.relayVideoEl, 0, 0, 320, 180);
      const frame = this.relayCanvas.toDataURL('image/jpeg', 0.45);
      void firstValueFrom(
        this.http.post(`${API_BASE_URL}${this.apiBasePrefix}/${this.room.roomId}/room/frame`, { frame }),
      ).catch(() => undefined);
    }, 450);
  }

  private async initLocalMedia(): Promise<void> {
    if (!navigator.mediaDevices?.getUserMedia) {
      this.toast.info('Camera/Microphone requires an HTTPS connection.');
      return;
    }
    const wantOn = this.room.isHost;
    try {
      this.localStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
      this.localStream.getAudioTracks().forEach((t) => (t.enabled = wantOn));
      this.localStream.getVideoTracks().forEach((t) => (t.enabled = wantOn));
      this.micEnabled.set(wantOn);
      this.camEnabled.set(wantOn);
      this.localPreviewStream.set(this.localStream);
    } catch {
      try {
        this.localStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
        this.localStream.getAudioTracks().forEach((t) => (t.enabled = wantOn));
        this.micEnabled.set(wantOn);
        this.camEnabled.set(false);
        this.localPreviewStream.set(this.localStream);
      } catch {
        this.micEnabled.set(false);
        this.camEnabled.set(false);
        this.toast.info('Joined classroom without camera/mic permissions.');
      }
    }
  }

  private async pushStateUpdate(): Promise<void> {
    try {
      await firstValueFrom(
        this.http.post(`${API_BASE_URL}${this.apiBasePrefix}/${this.room.roomId}/room/sync`, {
          micEnabled: this.micEnabled(),
          camEnabled: this.camEnabled(),
          handRaised: this.handRaised(),
          screenSharing: this.screenSharing(),
        }),
      );
    } catch {
      // ignore if stream handles state
    }
  }

  async toggleMic(): Promise<void> {
    const next = !this.micEnabled();
    if (next && (!this.localStream || this.localStream.getAudioTracks().length === 0)) {
      try {
        const audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const track = audioStream.getAudioTracks()[0];
        if (!this.localStream) this.localStream = new MediaStream();
        this.localStream.addTrack(track);
        await this.replaceTrackByKind('audio', track);
      } catch {
        this.toast.error('Microphone permission denied or unavailable.');
        return;
      }
    }
    this.localStream?.getAudioTracks().forEach((t) => (t.enabled = next));
    this.micEnabled.set(next);
    if (this.room.isHost && next && !this.isRecording()) {
      this.startHostRecording();
    }
    await this.pushStateUpdate();
  }

  async toggleCam(): Promise<void> {
    const next = !this.camEnabled();
    if (next && (!this.localStream || this.localStream.getVideoTracks().length === 0)) {
      try {
        const videoStream = await navigator.mediaDevices.getUserMedia({ video: true });
        const track = videoStream.getVideoTracks()[0];
        if (!this.localStream) this.localStream = new MediaStream();
        this.localStream.addTrack(track);
        await this.replaceTrackByKind('video', track);
      } catch {
        this.toast.error('Camera permission denied or unavailable.');
        return;
      }
    }
    this.localStream?.getVideoTracks().forEach((t) => (t.enabled = next));
    this.camEnabled.set(next);
    this.localPreviewStream.set(this.screenStream ?? this.localStream);
    if (this.room.isHost && next && !this.isRecording()) {
      this.startHostRecording();
    }
    await this.pushStateUpdate();
  }

  async toggleHand(): Promise<void> {
    this.handRaised.set(!this.handRaised());
    await this.pushStateUpdate();
  }

  async toggleScreenShare(): Promise<void> {
    if (this.screenSharing()) {
      this.screenStream?.getTracks().forEach((t) => t.stop());
      this.screenStream = null;
      this.screenSharing.set(false);
      await this.replaceTrackByKind('video', this.localStream?.getVideoTracks()[0] ?? null);
      this.localPreviewStream.set(this.localStream);
      await this.pushStateUpdate();
      return;
    }

    if (!navigator.mediaDevices?.getDisplayMedia) {
      this.toast.error('Screen sharing is not supported in this browser.');
      return;
    }
    try {
      this.screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      const screenTrack = this.screenStream.getVideoTracks()[0];
      screenTrack.onended = () => {
        if (this.screenSharing()) void this.toggleScreenShare();
      };
      this.screenSharing.set(true);
      await this.replaceTrackByKind('video', screenTrack);
      this.localPreviewStream.set(this.screenStream);
      await this.pushStateUpdate();
    } catch {
      this.screenSharing.set(false);
    }
  }

  private async replaceTrackByKind(kind: 'audio' | 'video', track: MediaStreamTrack | null): Promise<void> {
    for (const [peerId, pc] of this.peers.entries()) {
      const transceiver = pc
        .getTransceivers()
        .find((t) => t.sender?.track?.kind === kind || t.receiver?.track?.kind === kind);
      if (transceiver?.sender && track) {
        await transceiver.sender.replaceTrack(track);
      } else if (track && this.localStream) {
        pc.addTrack(track, this.localStream);
        try {
          const offer = await pc.createOffer();
          await pc.setLocalDescription(offer);
          await firstValueFrom(
            this.http.post(`${API_BASE_URL}${this.apiBasePrefix}/${this.room.roomId}/room/signal`, {
              toUserId: peerId,
              type: 'offer',
              payload: { sdp: offer.sdp, type: offer.type },
            }),
          );
        } catch {
          // ignore if peer is not ready for renegotiation
        }
      }
    }
  }

  async sendChat(): Promise<void> {
    const message = this.chatText.trim();
    if (!message) return;
    this.chatText = '';
    try {
      await firstValueFrom(
        this.http.post(`${API_BASE_URL}${this.apiBasePrefix}/${this.room.roomId}/room/chat`, { message }),
      );
    } catch {
      this.toast.error('Failed to send message.');
    }
  }

  private scrollChatToBottom(): void {
    setTimeout(() => {
      const el = document.querySelector<HTMLElement>('.mz-lc-chat-list');
      if (el) el.scrollTop = el.scrollHeight;
    }, 30);
  }

  toggleFullscreen(): void {
    const overlay = document.querySelector<HTMLElement>('.mz-lc-overlay');
    if (!overlay) return;
    if (!document.fullscreenElement) {
      void overlay.requestFullscreen().then(() => this.isFullscreen.set(true)).catch(() => undefined);
    } else {
      void document.exitFullscreen().then(() => this.isFullscreen.set(false)).catch(() => undefined);
    }
  }

  private startHostRecording(): void {
    if (typeof MediaRecorder === 'undefined' || !this.localStream || this.localStream.getTracks().length === 0) return;
    try {
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp8,opus')
        ? 'video/webm;codecs=vp8,opus'
        : MediaRecorder.isTypeSupported('video/webm')
          ? 'video/webm'
          : '';
      this.recordedChunks = [];
      this.mediaRecorder = mimeType
        ? new MediaRecorder(this.localStream, { mimeType })
        : new MediaRecorder(this.localStream);
      this.mediaRecorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) this.recordedChunks.push(ev.data);
      };
      this.mediaRecorder.start(1000);
      this.isRecording.set(true);
    } catch {
      this.isRecording.set(false);
    }
  }

  private async stopAndUploadRecording(): Promise<void> {
    if (!this.room.isHost || this.recordingUploaded || !this.mediaRecorder) return;
    const rec = this.mediaRecorder;
    if (rec.state === 'inactive') return;
    this.recordingUploaded = true;
    this.isRecording.set(false);

    await new Promise<void>((resolve) => {
      rec.onstop = () => resolve();
      try {
        rec.requestData();
        rec.stop();
      } catch {
        resolve();
      }
    });

    if (this.recordedChunks.length === 0) return;
    const blob = new Blob(this.recordedChunks, { type: rec.mimeType || 'video/webm' });
    this.recordedChunks = [];
    if (blob.size === 0) return;

    const token = this.authService.getAccessToken();
    try {
      const resp = await fetch(`${API_BASE_URL}${this.apiBasePrefix}/${this.room.roomId}/recording`, {
        method: 'POST',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          'Content-Type': blob.type || 'video/webm',
        },
        body: blob,
      });
      if (!resp.ok) {
        this.toast.error(`Failed to save recording (${resp.status}).`);
        return;
      }
      this.toast.success('Class recording saved for students.');
    } catch {
      this.toast.error('Failed to upload class recording.');
    }
  }

  async leaveClass(): Promise<void> {
    if (this.room.isHost && !this.isHospitalMode()) {
      await this.stopAndUploadRecording();
    }
    this.closed.emit({ ended: false });
  }

  async endClassForAll(): Promise<void> {
    try {
      if (!this.isHospitalMode()) {
        await this.stopAndUploadRecording();
      }
      await firstValueFrom(
        this.http.patch(`${API_BASE_URL}${this.apiBasePrefix}/${this.room.roomId}/status`, { status: 'ENDED' }),
      );
      this.toast.success(this.isHospitalMode() ? 'Live meeting ended.' : 'Live class ended.');
      this.closed.emit({ ended: true });
    } catch {
      this.toast.error(this.isHospitalMode() ? 'Failed to end live meeting.' : 'Failed to end live class.');
    }
  }

  private getOrCreatePeer(peerUserId: string): RTCPeerConnection {
    const existing = this.peers.get(peerUserId);
    if (existing) return existing;

    const pc = new RTCPeerConnection({
      iceCandidatePoolSize: 10,
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
        { urls: 'stun:stun2.l.google.com:19302' },
      ],
    });

    if (this.localStream) {
      const hasAudio = this.localStream.getAudioTracks().length > 0;
      const hasVideo = this.localStream.getVideoTracks().length > 0;
      for (const track of this.localStream.getTracks()) {
        pc.addTrack(track, this.localStream);
      }
      if (!hasAudio) pc.addTransceiver('audio', { direction: 'sendrecv' });
      if (!hasVideo) pc.addTransceiver('video', { direction: 'sendrecv' });
    } else {
      pc.addTransceiver('audio', { direction: 'sendrecv' });
      pc.addTransceiver('video', { direction: 'sendrecv' });
    }

    pc.onconnectionstatechange = () => {
      this.peerStates.update((prev) => ({ ...prev, [peerUserId]: pc.connectionState }));
      if (pc.connectionState === 'failed' && this.room.myUserId < peerUserId) {
        pc.close();
        this.peers.delete(peerUserId);
        void this.createOfferForPeer(peerUserId);
      }
    };

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        void firstValueFrom(
          this.http.post(`${API_BASE_URL}${this.apiBasePrefix}/${this.room.roomId}/room/signal`, {
            toUserId: peerUserId,
            type: 'ice',
            payload: event.candidate.toJSON() as Record<string, unknown>,
          }),
        ).catch(() => undefined);
      }
    };

    pc.ontrack = (event) => {
      const stream = event.streams[0] ?? new MediaStream([event.track]);
      this.remoteStreams.update((prev) => ({ ...prev, [peerUserId]: stream }));
    };

    this.peers.set(peerUserId, pc);
    return pc;
  }

  private async createOfferForPeer(peerUserId: string): Promise<void> {
    const pc = this.getOrCreatePeer(peerUserId);
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    await firstValueFrom(
      this.http.post(`${API_BASE_URL}${this.apiBasePrefix}/${this.room.roomId}/room/signal`, {
        toUserId: peerUserId,
        type: 'offer',
        payload: { sdp: offer.sdp, type: offer.type },
      }),
    );
  }

  private async flushPendingIce(peerUserId: string, pc: RTCPeerConnection): Promise<void> {
    const queued = this.pendingIce.get(peerUserId);
    if (!queued?.length) return;
    this.pendingIce.delete(peerUserId);
    for (const candidate of queued) {
      await pc.addIceCandidate(new RTCIceCandidate(candidate)).catch(() => undefined);
    }
  }

  private async handleSignal(sig: {
    fromUserId: string;
    type: 'offer' | 'answer' | 'ice';
    payload: Record<string, unknown>;
  }): Promise<void> {
    const pc = this.getOrCreatePeer(sig.fromUserId);
    if (sig.type === 'offer') {
      await pc.setRemoteDescription(new RTCSessionDescription(sig.payload as unknown as RTCSessionDescriptionInit));
      await this.flushPendingIce(sig.fromUserId, pc);
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      await firstValueFrom(
        this.http.post(`${API_BASE_URL}${this.apiBasePrefix}/${this.room.roomId}/room/signal`, {
          toUserId: sig.fromUserId,
          type: 'answer',
          payload: { sdp: answer.sdp, type: answer.type },
        }),
      );
    } else if (sig.type === 'answer') {
      await pc.setRemoteDescription(new RTCSessionDescription(sig.payload as unknown as RTCSessionDescriptionInit));
      await this.flushPendingIce(sig.fromUserId, pc);
    } else if (sig.type === 'ice') {
      const candidateInit = sig.payload as unknown as RTCIceCandidateInit;
      if (!pc.remoteDescription) {
        const list = this.pendingIce.get(sig.fromUserId) ?? [];
        list.push(candidateInit);
        this.pendingIce.set(sig.fromUserId, list);
      } else {
        await pc.addIceCandidate(new RTCIceCandidate(candidateInit)).catch(() => undefined);
      }
    }
  }
}
