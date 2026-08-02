import { Component } from '@angular/core';

import { Sidebar } from '../sidebar/sidebar';

@Component({
  selector: 'web-chat-shell',
  imports: [Sidebar],
  templateUrl: './shell.html',
  styleUrl: './shell.scss',
})
export class Shell {}
