export class Member {
    _id?: string;
    name: string;
    email: string;
    voicepart: string;
    joindate: Date;

    constructor(member: any = {}) {
        this._id = member._id;
        this.name = member.name || '';
        this.email = member.email || '';
        this.voicepart = member.voicepart || '';
        this.joindate = member.joindate ? new Date(member.joindate) : new Date();
    }
}    