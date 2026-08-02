import { Component } from '@angular/core';

import { NavBar } from '../nav-bar/nav-bar';

@Component({
  selector: 'web-chat-shell',
  imports: [NavBar],
  templateUrl: './shell.html',
  styleUrl: './shell.scss',
})
export class Shell {}
