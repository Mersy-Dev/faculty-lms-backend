import { Types } from "mongoose";
import { User, IUser } from "../../models/User.model";

export class UserRepository {
  // ─────────────────────────────────────────────
  // FIND ONE
  // ─────────────────────────────────────────────
  findById(id: string) {
    return User.findById(id).lean();
  }

  findByIdRaw(id: string) {
    // Returns a Mongoose document (not lean) for mutations
    return User.findById(id);
  }

  findByEmail(email: string) {
    return User.findOne({ email: email.toLowerCase() }).lean();
  }

  // ─────────────────────────────────────────────
  // FIND MANY — with pagination + search + filter
  // ─────────────────────────────────────────────
  async findMany(opts: {
    page: number;
    limit: number;
    role?: string;
    search?: string;
    active?: boolean;
  }) {
    const page = opts.page ?? 1; // ← add defaults
    const limit = opts.limit ?? 20; // ← add defaults

    const filter: any = {};
    if (opts.role) filter.role = opts.role;
    if (opts.search)
      filter.$or = [
        { firstName: { $regex: opts.search, $options: "i" } },
        { lastName: { $regex: opts.search, $options: "i" } },
        { email: { $regex: opts.search, $options: "i" } },
      ];
    if (opts.active !== undefined) filter.isActive = opts.active;

    const skip = (page - 1) * limit; // ← use local vars
    const total = await User.countDocuments(filter);
    const users = await User.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit) // ← use local vars
      .lean();

    return {
      users,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  // ─────────────────────────────────────────────
  // FIND ADMINS ONLY
  // ─────────────────────────────────────────────
  async findAdmins(opts: {
    page: number;
    limit: number;
    search?: string;
    active?: boolean;
  }) {
    return this.findMany({ ...opts, role: "ADMIN" });
  }

  // ─────────────────────────────────────────────
  // FIND STUDENTS ONLY
  // ─────────────────────────────────────────────
  async findStudents(opts: {
    page: number;
    limit: number;
    search?: string;
    programmeId?: string;
  }) {
    const filter: Record<string, any> = { role: "STUDENT", isActive: true };

    if (opts.programmeId) filter.programmeId = opts.programmeId; // ← add this

    if (opts.search) {
      const regex = new RegExp(opts.search, "i");
      filter.$or = [
        { firstName: regex },
        { lastName: regex },
        { email: regex },
      ];
    }
    return this.findMany({ ...opts, role: "STUDENT" });
  }

  // ─────────────────────────────────────────────
  // FIND FACULTY ONLY
  // ─────────────────────────────────────────────
  async findFaculty(opts: { page: number; limit: number; search?: string }) {
    return this.findMany({ ...opts, role: "FACULTY" });
  }

  // ─────────────────────────────────────────────
  // FIND MANY BY IDS (used to resolve enrolled student lists)
  // ─────────────────────────────────────────────
  findManyByIds(ids: (string | Types.ObjectId)[]) {
    return User.find({ _id: { $in: ids } })
      .select("firstName lastName email avatarUrl role isActive")
      .lean();
  }

  // ─────────────────────────────────────────────
  // UPDATE
  // ─────────────────────────────────────────────
  updateById(id: string, data: Partial<IUser>) {
    return User.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true },
    ).lean();
  }

  // ─────────────────────────────────────────────
  // DEACTIVATE / ACTIVATE (soft delete)
  // ─────────────────────────────────────────────
  setActiveStatus(id: string, isActive: boolean) {
    return User.findByIdAndUpdate(id, { isActive }, { new: true }).lean();
  }

  // ─────────────────────────────────────────────
  // HARD DELETE (admin only — use sparingly)
  // ─────────────────────────────────────────────
  deleteById(id: string) {
    return User.findByIdAndDelete(id);
  }

  // ─────────────────────────────────────────────
  // COUNT helpers
  // ─────────────────────────────────────────────
  countByRole(role: string) {
    return User.countDocuments({ role, isActive: true });
  }

  exists(id: string) {
    return User.exists({ _id: id });
  }
}
