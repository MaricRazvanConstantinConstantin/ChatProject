export class UsersService {
  #usersRepo;
  constructor({ usersRepo }) {
    this.#usersRepo = usersRepo;
  }
  list() {
    return this.#usersRepo.list();
  }
}
